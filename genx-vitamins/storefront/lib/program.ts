import { FREE_SHIPPING_AT, SHIPPING_FLAT, type Product } from "./products";

export type Pay = "once" | "monthly" | "prepaid";
export const PREPAID_MONTHS = 6;
const OFF: Record<Pay, number> = { once: 0, monthly: 0.2, prepaid: 0.25 };

/** The full price of a program, in cents. Shipping goes by the box's regular price, so a discount never adds a shipping charge. */
export function quote(items: Pick<Product, "price">[], months: number, pay: Pay) {
  const regular = items.reduce((n, p) => n + Math.round(p.price * 100), 0);
  const box = Math.round(regular * (1 - OFF[pay]));
  const shipping = regular === 0 || regular >= FREE_SHIPPING_AT * 100 ? 0 : Math.round(SHIPPING_FLAT * 100);
  const total = (box + shipping) * months;
  return { regular, box, shipping, total, saved: (regular - box) * months, charges: pay === "prepaid" ? 1 : months };
}

/** Charge and box dates, 30 days apart. */
export const dates = (start: Date, months: number) => Array.from({ length: months }, (_, i) => new Date(start.getTime() + i * 30 * 86_400_000));
