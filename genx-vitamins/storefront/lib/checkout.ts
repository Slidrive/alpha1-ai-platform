import Stripe from "stripe";
import { cartTotals, clean } from "./cart";
import { checkoutMode } from "./checkout-mode";
import { saveOrder, type Order } from "./orders";
import { notOnSale } from "./products";

export const cents = (dollars: number) => Math.round(dollars * 100);

/** Message is safe to show the shopper. */
export class CheckoutError extends Error {
  constructor(message: string, readonly status = 400) {
    super(message);
  }
}

/** Reads a JSON request, refusing form posts from other sites and oversized bodies. */
export async function readJson(req: Request): Promise<Record<string, unknown>> {
  if (!req.headers.get("content-type")?.startsWith("application/json")) throw new CheckoutError("Bad request.", 415);
  const text = await req.text();
  if (text.length > 20_000) throw new CheckoutError("That cart is too big.", 413);
  try {
    const v = JSON.parse(text);
    if (v && typeof v === "object") return v;
  } catch {}
  throw new CheckoutError("Bad request.");
}

const hits = new Map<string, number[]>();
/** Ten checkouts a minute per visitor, held in memory on this server. */
export function limit(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() || "local";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 10) throw new CheckoutError("Too many tries. Wait a minute, then try again.", 429);
  if (hits.size > 5000) hits.clear();
  hits.set(ip, [...recent, now]);
}

/** Rebuilds the cart from our own product list. Prices sent by the browser are never used. */
export function pricedCart(lines: unknown) {
  const cart = clean(lines);
  if (!cart.length || !Array.isArray(lines) || cart.length !== lines.length) {
    throw new CheckoutError("Something in your cart isn't available. Go back to the cart and check it.");
  }
  return cartTotals(cart);
}

const stripe = () =>
  new Stripe(process.env.STRIPE_SECRET_KEY!, { maxNetworkRetries: 2, timeout: 10_000, httpClient: Stripe.createFetchHttpClient() });

export async function startStripeCheckout(lines: unknown): Promise<string> {
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  const live = checkoutMode() === "stripe-live";
  if (!site || (live && !site.startsWith("https://"))) throw new Error("NEXT_PUBLIC_SITE_URL must be the site's https address");
  const cart = pricedCart(lines);
  for (const { product, line } of cart.detailed) {
    const reason = live ? notOnSale(product, line.subscription) : line.subscription ? "Monthly delivery isn't open yet." : null;
    if (reason) throw new CheckoutError(`${product.title}: ${reason}`, 409);
  }
  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    allowed_payment_method_types: ["card"],
    line_items: cart.detailed.map(({ product, line, unit }) => ({
      quantity: line.quantity,
      price_data: {
        currency: "usd",
        unit_amount: cents(unit),
        tax_behavior: "exclusive",
        product_data: {
          name: line.size ? `${product.title}, size ${line.size}` : product.title,
          metadata: { handle: product.handle, ...(line.size && { size: line.size }) },
        },
      },
    })),
    shipping_address_collection: { allowed_countries: ["US"] },
    shipping_options: [{
      shipping_rate_data: {
        type: "fixed_amount",
        display_name: cart.freeShipping ? "Free shipping" : "Standard shipping",
        fixed_amount: { amount: cents(cart.shipping), currency: "usd" },
        tax_behavior: "exclusive",
      },
    }],
    automatic_tax: { enabled: process.env.STRIPE_AUTOMATIC_TAX === "1" },
    success_url: `${site}/order/{CHECKOUT_SESSION_ID}`,
    cancel_url: `${site}/cart`,
  });
  if (!session.url) throw new Error("Stripe returned no checkout address");
  return session.url;
}

/** Checks the message really came from Stripe. Throws if it didn't. */
export const verifyEvent = (body: string, signature: string) =>
  stripe().webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!);

/** Looks the order up at Stripe. Returns null until it is paid. */
export async function paidStripeOrder(sessionId: string): Promise<Order | null> {
  const api = stripe();
  const s = await api.checkout.sessions.retrieve(sessionId);
  if (s.payment_status !== "paid") return null;
  const items = await api.checkout.sessions.listLineItems(sessionId, { limit: 100, expand: ["data.price.product"] });
  const ship = s.collected_information?.shipping_details;
  const a = ship?.address;
  return {
    id: s.id,
    kind: s.livemode ? "live" : "stripe-test",
    createdAt: new Date(s.created * 1000).toISOString(),
    items: items.data.map((i) => {
      const meta = (i.price?.product as Stripe.Product | undefined)?.metadata ?? {};
      return { handle: meta.handle ?? "", title: i.description ?? "", size: meta.size, subscription: false, quantity: i.quantity ?? 0, totalCents: i.amount_subtotal };
    }),
    shippingCents: s.total_details?.amount_shipping ?? 0,
    taxCents: s.total_details?.amount_tax ?? 0,
    totalCents: s.amount_total ?? 0,
    customer: {
      name: ship?.name ?? s.customer_details?.name ?? "",
      email: s.customer_details?.email ?? "",
      address: { line1: a?.line1 ?? "", line2: a?.line2 ?? undefined, city: a?.city ?? "", state: a?.state ?? "", postalCode: a?.postal_code ?? "", country: a?.country ?? "" },
    },
    sentToSupplier: false,
  };
}

export async function recordStripeOrder(sessionId: string) {
  const order = await paidStripeOrder(sessionId);
  return order ? saveOrder(order) : false;
}

/** Turns any failure into a response without leaking details to the shopper. */
export function failure(e: unknown) {
  if (e instanceof CheckoutError) return Response.json({ error: e.message }, { status: e.status });
  console.error("checkout failed:", e instanceof Error ? `${e.name}: ${e.message}` : "unknown error");
  return Response.json({ error: "Checkout isn't working right now. You haven't been charged. Try again soon." }, { status: 502 });
}
