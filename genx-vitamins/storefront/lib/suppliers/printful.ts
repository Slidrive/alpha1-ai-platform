import { SupplierError, type Supplier } from "./types";

/** Printful API v1. Written from its public documentation. Not yet tested with a real account. */
async function call(path: string, init: RequestInit = {}) {
  let res: Response;
  try {
    res = await fetch(`${process.env.PRINTFUL_URL || "https://api.printful.com"}${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${process.env.PRINTFUL_API_KEY}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new SupplierError("Printful didn't answer.", true);
  }
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, result: data.result };
}

const fail = (status: number) => new SupplierError(`Printful refused the request (code ${status}).`, status === 429 || status >= 500);

/** "123" for one size, or "S=123, M=456" for clothes. */
export function variant(ref: string, size?: string): number {
  const map = Object.fromEntries(ref.split(",").map((x) => x.split("=").map((y) => y.trim())));
  const id = Number(size ? map[size] : ref.trim());
  if (!Number.isInteger(id) || id <= 0) throw new SupplierError(`No Printful product ID saved${size ? ` for size ${size}` : ""}.`, false);
  return id;
}

export const printful: Supplier = {
  ready: () => Boolean(process.env.PRINTFUL_API_KEY),
  async send(ref, order, items, refs) {
    const a = order.customer.address;
    const body = {
      external_id: ref,
      recipient: { name: order.customer.name, email: order.customer.email, address1: a.line1, address2: a.line2, city: a.city, state_code: a.state, country_code: a.country, zip: a.postalCode },
      items: items.map((i) => ({ sync_variant_id: variant(refs[i.handle] ?? "", i.size), quantity: i.quantity })),
    };
    // A try that timed out may still have gone through, so look before ordering again.
    const before = await call(`/orders/@${ref}`);
    if (before.ok && before.result?.id) return confirm(before.result);
    if (before.status !== 404) throw fail(before.status);
    const made = await call("/orders", { method: "POST", body: JSON.stringify(body) });
    if (!made.ok || !made.result?.id) throw fail(made.status);
    return confirm(made.result);
  },
  async check(id) {
    const r = await call(`/orders/${encodeURIComponent(id)}`);
    if (!r.ok) throw fail(r.status);
    if (["failed", "canceled", "onhold"].includes(r.result?.status)) return { shipped: false, problem: `Printful marked this order "${r.result.status}".` };
    const s = r.result?.shipments?.[0];
    return s?.tracking_number ? { shipped: true, carrier: s.carrier, tracking: s.tracking_number, url: s.tracking_url } : { shipped: false };
  },
};

/** Orders start as unpaid drafts. Confirming is what charges us. */
async function confirm(o: { id: number; status: string }) {
  if (o.status === "draft") {
    const r = await call(`/orders/${o.id}/confirm`, { method: "POST" });
    if (!r.ok) throw fail(r.status);
  }
  return String(o.id);
}
