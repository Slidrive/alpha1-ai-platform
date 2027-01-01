import { randomUUID } from "node:crypto";
import { CheckoutError, adultOnly, cents, failure, limit, pricedCart, readJson } from "@/lib/checkout";
import { checkoutMode } from "@/lib/checkout-mode";
import { fullName } from "@/lib/products";
import { saveOrder } from "@/lib/orders";
import { EMAIL } from "@/lib/text";

/** Practice order: saved like a real one, never charged, never sent to a supplier. */
export async function POST(req: Request) {
  try {
    if (checkoutMode() !== "test") throw new CheckoutError("Practice checkout is off.", 404);
    limit(req);
    const body = await readJson(req);
    adultOnly(body.adult);
    const cart = pricedCart(body.lines);
    const field = (k: string, label: string, ok = /^.{1,120}$/) => {
      const v = String(body[k] ?? "").trim();
      if (!ok.test(v)) throw new CheckoutError(`Check the ${label}.`);
      return v;
    };
    const id = `practice_${randomUUID()}`;
    saveOrder({
      id,
      kind: "practice",
      createdAt: new Date().toISOString(),
      items: cart.detailed.map(({ product, line, lineTotal }) => ({
        handle: product.handle, title: fullName(product), size: line.size, subscription: line.subscription,
        quantity: line.quantity, totalCents: cents(lineTotal),
      })),
      shippingCents: cents(cart.shipping),
      taxCents: 0,
      totalCents: cents(cart.total),
      customer: {
        name: field("name", "name"),
        email: field("email", "email", EMAIL),
        address: {
          line1: field("line1", "street address"),
          city: field("city", "city"),
          state: field("state", "state", /^[A-Za-z]{2}$/).toUpperCase(),
          postalCode: field("postalCode", "ZIP code", /^\d{5}(-\d{4})?$/),
          country: "US",
        },
      },
    });
    return Response.json({ url: `/order/${id}` });
  } catch (e) {
    return failure(e);
  }
}
