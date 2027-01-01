import { queueEmail } from "./email";
import { inOneStep, one, run } from "./db";
import { splitOrder } from "./fulfill";
import { orderNumber, siteUrl, usd } from "./text";

export type OrderItem = { handle: string; title: string; size?: string; subscription: boolean; quantity: number; totalCents: number };
export type Address = { line1: string; line2?: string; city: string; state: string; postalCode: string; country: string };
export type Order = {
  id: string;
  /** practice orders are never charged and never reach a real supplier */
  kind: "practice" | "stripe-test" | "live";
  createdAt: string;
  items: OrderItem[];
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  customer: { name: string; email: string; address: Address };
  /** Stripe's payment number, needed for refunds */
  paymentId?: string;
};
export type OrderStatus = "open" | "canceled" | "refunded";

const ID = /^[A-Za-z0-9_-]{10,200}$/;

/** Saves an order, splits it by supplier and queues the receipt. Returns false if it was already saved. */
export function saveOrder(order: Order): boolean {
  if (!ID.test(order.id)) throw new Error("Bad order id");
  return inOneStep(() => {
    const added = run(
      "INSERT OR IGNORE INTO orders (id, kind, created_at, email, total_cents, data) VALUES (?, ?, ?, ?, ?, ?)",
      order.id, order.kind, order.createdAt, order.customer.email.toLowerCase(), order.totalCents, JSON.stringify(order),
    );
    if (!added) return false;
    splitOrder(order);
    const lines = order.items.map((i) => `${i.quantity} x ${i.title}${i.size && !i.title.includes("size") ? `, size ${i.size}` : ""}: ${usd(i.totalCents)}`);
    queueEmail({
      key: `receipt:${order.id}`, to: order.customer.email, practice: order.kind !== "live",
      subject: `${order.kind === "live" ? "We got your order" : "Practice order"} ${orderNumber(order.id)}`,
      body: [
        order.kind === "live" ? "Thanks. Your payment went through." : "This was a test. Nothing was charged and nothing will ship.", "",
        ...lines, `Shipping: ${order.shippingCents ? usd(order.shippingCents) : "Free"}`,
        ...(order.taxCents ? [`Tax: ${usd(order.taxCents)}`] : []), `Total: ${usd(order.totalCents)}`, "",
        "Items from different makers ship in separate packages. We'll email you when each one ships.",
        `Check on it any time: ${siteUrl()}/track`,
      ].join("\n"),
    });
    return true;
  });
}

type Row = { data: string; status: OrderStatus };
const read = (r?: Row) => (r ? { ...(JSON.parse(r.data) as Order), status: r.status } : null);

export const readOrder = (id: string) => (ID.test(id) ? read(one<Row>("SELECT data, status FROM orders WHERE id = ?", id)) : null);

/** Needs both the order number and the email used to buy. */
export const findOrder = (number: string, email: string) =>
  read(one<Row>("SELECT data, status FROM orders WHERE upper(substr(id, -8)) = ? AND email = ? ORDER BY created_at DESC LIMIT 1",
    number.trim().replace(/^#/, "").toUpperCase(), email.trim().toLowerCase()));
