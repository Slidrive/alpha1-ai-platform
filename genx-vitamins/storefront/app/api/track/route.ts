import { CheckoutError, failure, limit, readJson } from "@/lib/checkout";
import { one } from "@/lib/db";
import { canStop, shipmentsFor } from "@/lib/fulfill";
import { findOrder, type OrderItem } from "@/lib/orders";
import { orderNumber } from "@/lib/text";

export async function POST(req: Request) {
  try {
    limit(req, "track");
    const { number, email } = await readJson(req);
    const order = findOrder(String(number ?? ""), String(email ?? ""));
    if (!order) throw new CheckoutError("No order matches that number and email. Check both and try again.", 404);
    const open = one<{ kind: string }>("SELECT kind FROM requests WHERE order_id = ? AND status = 'open'", order.id);
    return Response.json({
      number: orderNumber(order.id), status: order.status, practice: order.kind !== "live", placed: order.createdAt,
      request: open?.kind ?? null, canStop: canStop(order.id),
      packages: shipmentsFor(order.id).map((s) => ({
        status: s.status === "shipped" ? "On its way" : s.status === "sent" ? "Being made" : s.status === "canceled" ? "Canceled" : "Getting ready",
        items: (JSON.parse(s.items) as OrderItem[]).map((i) => `${i.quantity} × ${i.title}${i.size && !i.title.includes("size") ? `, size ${i.size}` : ""}`),
        carrier: s.carrier, tracking: s.tracking, url: s.tracking_url,
      })),
    });
  } catch (e) {
    return failure(e, "We couldn't look that up. Try again in a minute.");
  }
}
