import { randomUUID } from "node:crypto";
import { link, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

export type OrderItem = { handle: string; title: string; size?: string; subscription: boolean; quantity: number; totalCents: number };
export type Address = { line1: string; line2?: string; city: string; state: string; postalCode: string; country: string };
export type Order = {
  id: string;
  /** practice orders are never charged and must never be sent to a supplier */
  kind: "practice" | "stripe-test" | "live";
  createdAt: string;
  items: OrderItem[];
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  customer: { name: string; email: string; address: Address };
  sentToSupplier: boolean;
};

const ID = /^[A-Za-z0-9_-]{10,200}$/;
const dir = () => path.resolve(process.env.ORDERS_DIR || "./data/orders");

/** Saves an order once. Returns false if that order was already saved. */
export async function saveOrder(order: Order): Promise<boolean> {
  if (!ID.test(order.id)) throw new Error("Bad order id");
  await mkdir(dir(), { recursive: true, mode: 0o700 });
  const tmp = path.join(dir(), `.${randomUUID()}.tmp`);
  try {
    await writeFile(tmp, JSON.stringify(order, null, 2), { mode: 0o600, flush: true });
    await link(tmp, path.join(dir(), `${order.id}.json`)); // fails if the order exists, so repeats can't overwrite it
    return true;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "EEXIST") return false;
    throw e;
  } finally {
    await rm(tmp, { force: true });
  }
}

export async function readOrder(id: string): Promise<Order | null> {
  if (!ID.test(id)) return null;
  try {
    return JSON.parse(await readFile(path.join(dir(), `${id}.json`), "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}
