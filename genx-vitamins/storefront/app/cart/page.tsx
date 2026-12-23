"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  cartTotals,
  readCart,
  removeFromCart,
  updateQuantity,
  type CartLine,
} from "@/lib/cart";

export default function CartPage() {
  const [lines, setLines] = useState<CartLine[]>([]);

  useEffect(() => {
    const sync = () => setLines(readCart());
    sync();
    window.addEventListener("genx-cart-changed", sync);
    return () => window.removeEventListener("genx-cart-changed", sync);
  }, []);

  const totals = cartTotals(lines);

  return (
    <section className="container-x pt-10">
      <div className="chip bg-ink text-lime">Cart</div>
      <h1 className="mt-3 font-display text-5xl font-black tracking-tightest">Your stack</h1>

      {totals.count === 0 ? (
        <div className="mt-12 rounded-3xl border border-mist bg-white p-10 text-center">
          <p className="font-display text-xl">Empty. Go build a stack.</p>
          <Link href="/shop" className="btn btn-primary mt-4">
            Shop the stack →
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            {totals.detailed.map(({ line, product, unit, lineTotal }) => (
              <div
                key={product.handle + line.subscription}
                className="flex gap-4 rounded-2xl border border-mist bg-white p-4"
              >
                <div
                  className="grid h-24 w-24 place-items-center rounded-xl"
                  style={{ background: product.bottleHue }}
                >
                  <svg viewBox="0 0 200 320" className="h-5/6 w-auto">
                    <rect x="62" y="18" width="76" height="40" rx="6" fill={product.accentHex} />
                    <rect x="40" y="76" width="120" height="228" rx="16" fill={product.bottleHue} />
                    <rect x="40" y="130" width="120" height="118" fill={product.accentHex} />
                    <text
                      x="100"
                      y="195"
                      textAnchor="middle"
                      fontFamily="Space Grotesk, Inter, sans-serif"
                      fontWeight="900"
                      fontSize="26"
                      fill="#0E0E10"
                    >
                      {product.title.split(" ")[0].toUpperCase()}
                    </text>
                  </svg>
                </div>
                <div className="flex flex-1 flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-xl font-bold">{product.title}</h3>
                    {line.subscription && (
                      <span className="chip bg-lime text-ink">Subscription</span>
                    )}
                  </div>
                  <p className="text-sm text-ash">{product.tagline}</p>
                  <div className="mt-auto flex items-center gap-3">
                    <div className="flex items-center overflow-hidden rounded-full border border-ink">
                      <button
                        type="button"
                        className="px-3 py-1 font-bold"
                        onClick={() =>
                          updateQuantity(product.handle, line.subscription, line.quantity - 1)
                        }
                      >
                        −
                      </button>
                      <span className="min-w-[2ch] px-3 text-center font-bold">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        className="px-3 py-1 font-bold"
                        onClick={() =>
                          updateQuantity(product.handle, line.subscription, line.quantity + 1)
                        }
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="text-xs font-semibold text-ash underline-offset-4 hover:text-blood hover:underline"
                      onClick={() => removeFromCart(product.handle, line.subscription)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-display text-2xl font-black">${lineTotal}</div>
                  <div className="text-xs text-ash">${unit} ea</div>
                </div>
              </div>
            ))}
          </div>

          <aside className="h-fit rounded-3xl border border-ink bg-ink p-6 text-bone">
            <div className="chip bg-lime text-ink">Summary</div>
            <h2 className="mt-3 font-display text-2xl font-bold">Order total</h2>
            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-mist">Subtotal</dt>
                <dd className="font-semibold">${totals.subtotal.toFixed(2)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-mist">Shipping</dt>
                <dd className="font-semibold">
                  {totals.shipping === 0 ? "Free" : `$${totals.shipping.toFixed(2)}`}
                </dd>
              </div>
              {totals.shipping > 0 && (
                <div className="rounded-xl bg-ash p-3 text-xs text-mist">
                  Free shipping at $60. You're $
                  {(60 - totals.subtotal).toFixed(2)} away.
                </div>
              )}
              <div className="mt-2 flex justify-between border-t border-ash pt-4 text-lg">
                <dt className="font-bold">Total</dt>
                <dd className="font-display text-2xl font-black text-lime">
                  ${totals.total.toFixed(2)}
                </dd>
              </div>
            </dl>
            <button
              type="button"
              className="btn btn-accent mt-6 w-full py-4 text-base"
              onClick={() => alert("Square checkout wires up in Phase 2.")}
            >
              Check out with Square →
            </button>
            <p className="mt-3 text-center text-xs text-mist">
              Payments via Square. 2.6% + 10¢. No platform tax.
            </p>
          </aside>
        </div>
      )}
    </section>
  );
}
