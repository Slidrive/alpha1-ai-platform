import type { Order, OrderItem } from "../orders";

export type Tracking = { shipped: boolean; carrier?: string; tracking?: string; url?: string; problem?: string };

/** Every supplier plugs in here, so changing one never touches the store. */
export type Supplier = {
  ready(): boolean;
  /** Must be safe to call twice with the same reference. Returns the supplier's order number. */
  send(ref: string, order: Order, items: OrderItem[], refs: Record<string, string>): Promise<string>;
  check(supplierOrderId: string): Promise<Tracking>;
};

/** retry: worth trying again by itself (timeouts, busy). Otherwise a person has to look. */
export class SupplierError extends Error {
  constructor(message: string, readonly retry: boolean) {
    super(message);
  }
}
