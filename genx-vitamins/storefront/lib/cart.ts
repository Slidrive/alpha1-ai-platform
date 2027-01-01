import {
  FREE_SHIPPING_AT,
  SHIPPING_FLAT,
  SWITCH_OFF,
  canSubscribe,
  getProduct,
  subscriptionPrice,
  type Product,
} from "./products";

export type CartLine = { handle: string; size?: string; subscription: boolean; quantity: number };

const KEY = "genx-cart-v2";
const MAX_QTY = 20;

export const lineKey = (l: Omit<CartLine, "quantity">) =>
  `${l.handle}|${l.size ?? ""}|${l.subscription ? "sub" : "once"}`;

/** Drops anything malformed, discontinued, or missing a required size. */
export function clean(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((l): CartLine[] => {
    const p = typeof l?.handle === "string" ? getProduct(l.handle) : undefined;
    const quantity = Math.min(MAX_QTY, Math.floor(Number(l?.quantity)));
    if (!p || !(quantity >= 1)) return [];
    if (p.sizes && !p.sizes.includes(l.size)) return [];
    return [
      {
        handle: p.handle,
        size: p.sizes ? l.size : undefined,
        subscription: Boolean(l.subscription) && canSubscribe(p),
        quantity,
      },
    ];
  });
}

export function readCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    return clean(JSON.parse(window.localStorage.getItem(KEY) ?? "[]"));
  } catch {
    return [];
  }
}

/** Returns false when the browser refuses to store the cart (private mode, storage full). */
function writeCart(lines: CartLine[]): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event("genx-cart-changed"));
  return true;
}

export const clearCart = () => writeCart([]);

export function addToCart(item: Omit<CartLine, "quantity">, quantity = 1): boolean {
  const lines = readCart();
  const hit = lines.find((l) => lineKey(l) === lineKey(item));
  if (hit) hit.quantity = Math.min(MAX_QTY, hit.quantity + quantity);
  else lines.push({ ...item, quantity });
  return writeCart(clean(lines));
}

export const updateQuantity = (key: string, quantity: number) =>
  writeCart(clean(readCart().map((l) => (lineKey(l) === key ? { ...l, quantity } : l))));

export const removeFromCart = (key: string) =>
  writeCart(readCart().filter((l) => lineKey(l) !== key));

/** Pass the live product list so the owner's current prices are used. */
export function cartTotals(lines: CartLine[], list?: Product[]) {
  const detailed = lines.flatMap((line) => {
    const product = getProduct(line.handle, list);
    if (!product) return [];
    const unit = line.subscription ? subscriptionPrice(product) : product.price;
    return [{ line, product, unit, off: 0, lineTotal: Math.round(unit * line.quantity * 100) / 100 }];
  });
  // Switch offer: one bottle of ours at a discount for each brand in the cart that it can replace. Never on a monthly price.
  const ours = new Set(detailed.flatMap((d) => d.product.match ?? []));
  for (const d of detailed) {
    if (d.line.subscription || !ours.delete(d.product.handle)) continue;
    d.off = Math.round(d.unit * SWITCH_OFF * 100) / 100;
    d.lineTotal = Math.round((d.lineTotal - d.off) * 100) / 100;
  }
  const subtotal = Math.round(detailed.reduce((n, d) => n + d.lineTotal, 0) * 100) / 100;
  const freeShipping = subtotal >= FREE_SHIPPING_AT;
  const shipping = freeShipping || !detailed.length ? 0 : SHIPPING_FLAT;
  return {
    detailed,
    subtotal,
    count: detailed.reduce((n, d) => n + d.line.quantity, 0),
    freeShipping,
    shipping,
    total: Math.round((subtotal + shipping) * 100) / 100,
    toFreeShipping: Math.max(0, Math.round((FREE_SHIPPING_AT - subtotal) * 100) / 100),
  };
}

const STARTED = "genx-checkout-started";

/** Remembers that this browser left for checkout, so the order page empties only that cart. */
export function markCheckoutStarted() {
  try {
    window.localStorage.setItem(STARTED, "1");
  } catch {}
}

export function clearCartAfterCheckout() {
  try {
    if (!window.localStorage.getItem(STARTED)) return;
    window.localStorage.removeItem(STARTED);
  } catch {
    return;
  }
  clearCart();
}
