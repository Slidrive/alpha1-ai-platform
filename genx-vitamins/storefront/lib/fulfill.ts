import { setups } from "./catalog";
import { all, one, run } from "./db";
import { alertOwner, queueEmail } from "./email";
import type { Order, OrderItem } from "./orders";
import { getProduct } from "./products";
import { SUPPLIER_NAMES, SupplierError, supplierFor } from "./suppliers";
import { orderNumber, siteUrl, usd } from "./text";

/** queued: going out. approve: waiting for the owner's yes. manual: owner places it by hand. problem: needs a person. */
export type ShipmentStatus = "queued" | "approve" | "manual" | "sent" | "shipped" | "problem" | "canceled";
export type Shipment = {
  id: number; order_id: string; supplier: string; items: string; cost_cents: number | null; status: ShipmentStatus;
  supplier_order_id: string | null; carrier: string | null; tracking: string | null; tracking_url: string | null;
  note: string | null; attempts: number; next_at: number; sent_at: number | null;
};

const TRIES = 5;
const DAY = 86_400_000;
export const supplierName = (s: string) => SUPPLIER_NAMES[s] ?? s;
export const shipmentsFor = (orderId: string) => all<Shipment>("SELECT * FROM shipments WHERE order_id = ? ORDER BY id", orderId);
export const NEEDS_OWNER = "('approve','manual','problem')";

/** One package record per supplier. Called in the same step that saves the order. */
export function splitOrder(order: Order) {
  const costs = setups();
  const groups = new Map<string, OrderItem[]>();
  for (const i of order.items) {
    const s = getProduct(i.handle)?.supplier ?? "unknown";
    groups.set(s, [...(groups.get(s) ?? []), i]);
  }
  for (const [supplier, items] of groups) {
    const known = items.every((i) => costs[i.handle]?.cost);
    const cost = known ? Math.round(items.reduce((n, i) => n + i.quantity * ((costs[i.handle].cost ?? 0) + (costs[i.handle].shipCost ?? 0)), 0) * 100) : null;
    const auto = supplierFor(order, supplier);
    const status: ShipmentStatus = !auto || !auto.ready() ? "manual" : mayAutoSend(order, cost) ? "queued" : "approve";
    run("INSERT INTO shipments (order_id, supplier, items, cost_cents, status) VALUES (?, ?, ?, ?, ?)", order.id, supplier, JSON.stringify(items), cost, status);
    if (status !== "queued") {
      alertOwner(`needs:${order.id}:${supplier}`, `Order ${orderNumber(order.id)} needs you`,
        `${status === "manual" ? `Place this order with ${supplierName(supplier)}, then add the tracking number.` : `Approve sending this order to ${supplierName(supplier)}.`}\n\n${siteUrl()}/admin`);
    }
  }
}

/** Real supplier orders cost the owner money. They go out alone only if he turned that on and today's limit isn't used up. */
function mayAutoSend(order: Order, cost: number | null) {
  if (order.kind !== "live") return true;
  const cap = Number(process.env.SUPPLIER_DAILY_LIMIT) * 100;
  if (process.env.AUTO_SEND_ORDERS !== "1" || !(cap > 0) || cost === null) return false;
  const used = one<{ n: number }>(
    `SELECT COALESCE(SUM(s.cost_cents), 0) n FROM shipments s JOIN orders o ON o.id = s.order_id
     WHERE o.kind = 'live' AND (s.status = 'queued' OR s.sent_at > ?)`, Date.now() - DAY)!.n;
  return used + cost <= cap;
}

const loadOrder = (id: string): Order => JSON.parse(one<{ data: string }>("SELECT data FROM orders WHERE id = ?", id)!.data);

function problem(s: Shipment, note: string) {
  run("UPDATE shipments SET status = 'problem', note = ? WHERE id = ? AND status IN ('queued','sent')", note, s.id);
  alertOwner(`problem:${s.id}:${s.attempts}`, `Problem with order ${orderNumber(s.order_id)}`, `${note}\n\n${siteUrl()}/admin`);
}

export function markShipped(s: Shipment, t: { carrier?: string; tracking?: string; url?: string }) {
  const changed = run(
    "UPDATE shipments SET status = 'shipped', carrier = ?, tracking = ?, tracking_url = ?, note = NULL, sent_at = COALESCE(sent_at, ?) WHERE id = ? AND status NOT IN ('shipped','canceled')",
    t.carrier ?? null, t.tracking ?? null, t.url && /^https:\/\//.test(t.url) ? t.url : null, Date.now(), s.id);
  if (!changed) return;
  const order = loadOrder(s.order_id);
  const items = (JSON.parse(s.items) as OrderItem[]).map((i) => `${i.quantity} x ${i.title}`).join("\n");
  queueEmail({
    key: `shipped:${s.id}`, to: order.customer.email, practice: order.kind !== "live", subject: `A package from order ${orderNumber(order.id)} is on its way`,
    body: [items, "", `${t.carrier ?? "Carrier"}: ${t.tracking ?? "no tracking number"}`, ...(t.url ? [t.url] : []), "", `Check the whole order: ${siteUrl()}/track`].join("\n"),
  });
}

/** Sends waiting packages and looks for tracking on ones already sent. */
export async function runShipments(now = Date.now()) {
  for (const s of all<Shipment>("SELECT * FROM shipments WHERE status IN ('queued','sent') AND next_at <= ? ORDER BY next_at LIMIT 25", now)) {
    // Claim it for two minutes. If the server stops halfway, it's picked up again and the supplier's reference prevents a second order.
    if (!run("UPDATE shipments SET next_at = ? WHERE id = ? AND status = ? AND next_at <= ?", now + 120_000, s.id, s.status, now)) continue;
    const order = loadOrder(s.order_id);
    const supplier = supplierFor(order, s.supplier);
    if (!supplier?.ready()) {
      run("UPDATE shipments SET status = 'manual', note = ? WHERE id = ?", `${supplierName(s.supplier)} isn't connected.`, s.id);
      continue;
    }
    try {
      if (s.status === "queued") {
        const refs = Object.fromEntries(Object.entries(setups()).map(([h, v]) => [h, v.supplierRef ?? ""]));
        const id = await supplier.send(`gx-${s.id}-${orderNumber(order.id)}`, order, JSON.parse(s.items), refs);
        run("UPDATE shipments SET status = 'sent', supplier_order_id = ?, sent_at = ?, attempts = 0, note = NULL, next_at = ? WHERE id = ? AND status = 'queued'",
          id, now, now + (order.kind === "live" ? 1_800_000 : 5_000), s.id);
      } else {
        const t = await supplier.check(s.supplier_order_id!);
        if (t.problem) problem(s, t.problem);
        else if (t.shipped) markShipped(s, t);
        else run("UPDATE shipments SET attempts = 0, next_at = ? WHERE id = ?", now + 1_800_000, s.id);
      }
    } catch (e) {
      const retry = !(e instanceof SupplierError) || e.retry;
      const note = e instanceof SupplierError ? e.message : "Something went wrong on our side.";
      if (!(e instanceof SupplierError)) console.error("shipment", s.id, e instanceof Error ? e.message : "unknown error");
      if (!retry || s.attempts + 1 >= TRIES) problem({ ...s, attempts: s.attempts + 1 }, note);
      else run("UPDATE shipments SET attempts = attempts + 1, note = ?, next_at = ? WHERE id = ?", note, now + 60_000 * 4 ** s.attempts, s.id);
    }
  }
}

/** Owner said yes, or asked to try again. */
export const release = (id: number) =>
  run("UPDATE shipments SET status = 'queued', attempts = 0, next_at = 0, note = NULL WHERE id = ? AND status IN ('approve','problem') AND supplier_order_id IS NULL", id);

/** True when nothing has gone to a supplier yet, so the order can still be stopped. */
export const canStop = (orderId: string) =>
  !one("SELECT 1 FROM shipments WHERE order_id = ? AND (supplier_order_id IS NOT NULL OR status IN ('sent','shipped') OR (status = 'queued' AND next_at > 0))", orderId);
