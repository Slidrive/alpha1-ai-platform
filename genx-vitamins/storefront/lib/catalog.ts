import { all, run } from "./db";
import { PRODUCTS, SWITCH_OFF, canSubscribe, subscriptionPrice, type Product } from "./products";

/** What the owner fills in for each product. Costs stay on the server. */
export type Setup = {
  price?: number; cost?: number; shipCost?: number; supplierRef?: string;
  facts?: string; otherIngredients?: string; warnings?: string; madeIn?: string;
  sampleApproved?: boolean; brandApproved?: boolean; live?: boolean;
};

export function setups(): Record<string, Setup> {
  return Object.fromEntries(all<{ handle: string; data: string }>("SELECT * FROM setup").map((r) => [r.handle, JSON.parse(r.data)]));
}

/** What's still missing before this product can be sold for real. */
export function missing(p: Product, s: Setup): string[] {
  const need: [boolean, string][] = [
    [!s.cost, "supplier cost"],
    [s.shipCost === undefined, "shipping cost"],
    [!s.supplierRef, "supplier product ID"],
    [!s.sampleApproved, "approved sample"],
    [Boolean(p.brand) && !s.brandApproved, "the brand's written approval"],
    [p.category === "Supplements" && !s.facts, "Supplement Facts"],
    [p.category === "Supplements" && !s.otherIngredients, "other ingredients and allergens"],
    [p.category === "Supplements" && !s.warnings, "warnings"],
  ];
  return need.filter(([bad]) => bad).map(([, label]) => label);
}

/** Share of the price left after product, shipping and a typical 2.9% + 30 cent card fee. */
export function margin(price: number, s: Setup): number | null {
  if (!s.cost || !price) return null;
  return (price - s.cost - (s.shipCost ?? 0) - price * 0.029 - 0.3) / price;
}
export const margins = (p: Product, s: Setup) => ({
  once: margin(p.price, s),
  monthly: canSubscribe(p) ? margin(subscriptionPrice(p), s) : null,
  switched: PRODUCTS.some((x) => x.match === p.handle) ? margin(p.price * (1 - SWITCH_OFF), s) : null,
});

/** The product list with the owner's prices and labels applied. Safe to send to the browser. */
export function catalog(): Product[] {
  const saved = setups();
  return PRODUCTS.map((p) => {
    const s = saved[p.handle];
    if (!s) return p;
    return {
      ...p, price: s.price || p.price, facts: s.facts, otherIngredients: s.otherIngredients, warnings: s.warnings,
      madeIn: s.madeIn, live: Boolean(s.live) && missing(p, s).length === 0,
    };
  });
}

export function saveSetup(handle: string, s: Setup) {
  const p = PRODUCTS.find((x) => x.handle === handle);
  if (!p) throw new Error("No such product");
  if (missing(p, s).length) s.live = false;
  run("INSERT INTO setup (handle, data) VALUES (?, ?) ON CONFLICT(handle) DO UPDATE SET data = excluded.data", handle, JSON.stringify(s));
}
