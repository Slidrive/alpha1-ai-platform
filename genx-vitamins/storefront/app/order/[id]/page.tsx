import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ClearCart from "@/components/ClearCart";
import { shipmentsFor } from "@/lib/fulfill";
import { orderNumber, usd } from "@/lib/text";
import { paidStripeOrder } from "@/lib/checkout";
import { checkoutMode } from "@/lib/checkout-mode";
import { readOrder, type Order } from "@/lib/orders";

export const metadata: Metadata = { title: "Your order", robots: { index: false }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";

/** Shows what was bought and the total. Never shows the name, email or address: anyone with the link can open it. */
export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let order: Order | null = readOrder(id);
  if (!order) {
    // The shopper can get here before Stripe's message does, so ask Stripe directly.
    if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(id) || !checkoutMode().startsWith("stripe")) notFound();
    order = await paidStripeOrder(id).catch(() => null);
  }
  if (!order) {
    return (
      <section className="container-x min-h-[50vh] pt-12">
        <h1 className="font-display text-5xl font-bold">We&apos;re checking your payment.</h1>
        <p className="mt-4 text-xl text-steel">Refresh this page in a minute. Please don&apos;t order again yet.</p>
      </section>
    );
  }
  const rows = [["Shipping", order.shippingCents ? usd(order.shippingCents) : "Free"], ...(order.taxCents ? [["Tax", usd(order.taxCents)]] : [])];
  return (
    <section className="container-x min-h-[50vh] pt-12">
      <ClearCart />
      <h1 className="font-display text-5xl font-bold">{order.kind === "practice" ? "Practice order placed." : "Got it. Thank you."}</h1>
      <p className="mt-4 max-w-xl text-xl text-steel">
        {order.kind === "live" ? "Your payment went through and your order is in." : "This was a test. Nothing was charged and nothing will ship."}
      </p>
      <div className="card mt-8 max-w-xl p-6">
        <h2 className="font-display text-2xl font-bold">Order {orderNumber(order.id)}</h2>
        <ul className="mt-4 space-y-2">
          {order.items.map((i, n) => (
            <li key={n} className="flex justify-between gap-3">
              <span>{i.quantity} × {i.title}{i.size && !i.title.includes("size") && `, size ${i.size}`}{i.subscription && ", monthly"}</span>
              <span className="font-bold">{usd(i.totalCents)}</span>
            </li>
          ))}
          {rows.map(([k, v]) => <li key={k} className="flex justify-between"><span>{k}</span><span className="font-bold">{v}</span></li>)}
          <li className="flex justify-between border-t border-white/15 pt-2 text-lg font-bold"><span>Total</span><span>{usd(order.totalCents)}</span></li>
        </ul>
      </div>
      <p className="mt-6 max-w-xl">{shipmentsFor(order.id).length > 1 && "This ships in separate packages. "}Keep your order number. With it and your email you can check tracking, cancel or ask for a return.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={`/track?order=${orderNumber(order.id)}`} className="btn btn-lime">Track this order</Link>
        <Link href="/shop" className="btn btn-line">Keep shopping</Link>
      </div>
    </section>
  );
}
