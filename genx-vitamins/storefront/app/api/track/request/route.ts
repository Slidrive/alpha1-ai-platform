import { CheckoutError, failure, limit, readJson } from "@/lib/checkout";
import { run } from "@/lib/db";
import { alertOwner } from "@/lib/email";
import { canStop } from "@/lib/fulfill";
import { findOrder } from "@/lib/orders";
import { orderNumber, siteUrl } from "@/lib/text";

/** The shopper asks to cancel or return. The owner decides before any money moves. */
export async function POST(req: Request) {
  try {
    limit(req, "request", 5);
    const b = await readJson(req);
    const order = findOrder(String(b.number ?? ""), String(b.email ?? ""));
    if (!order || order.status !== "open") throw new CheckoutError("No open order matches that number and email.", 404);
    const kind = canStop(order.id) ? "cancel" : "return";
    const added = run("INSERT OR IGNORE INTO requests (order_id, kind, note, created_at) VALUES (?, ?, ?, ?)", order.id, kind, String(b.note ?? "").slice(0, 1000), Date.now());
    if (added) alertOwner(`request:${order.id}:${Date.now()}`, `A customer wants to ${kind} order ${orderNumber(order.id)}`, `${siteUrl()}/admin`);
    return Response.json({ request: kind });
  } catch (e) {
    return failure(e, "Your request didn't send. Try again in a minute.");
  }
}
