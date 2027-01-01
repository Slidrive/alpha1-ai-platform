import type { Order } from "../orders";
import { practice } from "./practice";
import { printful } from "./printful";
import type { Supplier } from "./types";

export { SupplierError } from "./types";

export const SUPPLIER_NAMES: Record<string, string> = { supliful: "Supliful", printful: "Printful", distributor: "the brand's distributor", practice: "Practice supplier" };

/** Suppliers that can be sent orders by the site. Any other supplier's orders wait for the owner to place them by hand. */
const AUTOMATIC: Record<string, Supplier> = { printful };

export const supplierFor = (order: Pick<Order, "kind">, name: string): Supplier | null =>
  order.kind === "live" ? AUTOMATIC[name] ?? null : practice;
