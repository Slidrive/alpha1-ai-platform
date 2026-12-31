"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProductArt from "@/components/ProductArt";
import { cartTotals, lineKey, readCart, removeFromCart, updateQuantity, type CartLine } from "@/lib/cart";
import { money } from "@/lib/products";

export default function CartPage() {
  const [lines, setLines] = useState<CartLine[] | null>(null);

  useEffect(() => {
    const sync = () => setLines(readCart());
    sync();
    window.addEventListener("genx-cart-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("genx-cart-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const totals = cartTotals(lines ?? []);

  return (
    <section className="container-x min-h-[50vh] pt-12">
      <h1 className="font-display text-5xl font-bold">Your cart</h1>
      {lines && totals.count === 0 && (
        <div className="mt-8">
          <p className="text-xl text-steel">Nothing in here yet.</p>
          <Link href="/shop" className="btn btn-lime mt-5">Shop everything</Link>
        </div>
      )}
      {totals.count > 0 && (
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_360px]">
          <ul className="space-y-3">
            {totals.detailed.map(({ line, product, unit, lineTotal }) => {
              const key = lineKey(line);
              return (
                <li key={key} className="card flex gap-4 p-3 sm:p-4">
                  <Link href={`/product/${product.handle}`} className="stage h-28 w-24 shrink-0" tabIndex={-1} aria-hidden="true">
                    <ProductArt product={product} className="h-24 w-auto" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-3">
                      <h2 className="font-display text-xl font-bold"><Link href={`/product/${product.handle}`}>{product.title}</Link></h2>
                      <span className="font-display text-xl font-bold">{money(lineTotal)}</span>
                    </div>
                    <p className="text-sm text-steel">
                      {[line.size && `Size ${line.size}`, line.subscription && "Monthly", `${money(unit)} each`].filter(Boolean).join(", ")}
                    </p>
                    <div className="mt-auto flex items-center gap-4 pt-2">
                      <div className="flex items-center bg-ink">
                        <button type="button" className="h-10 w-10 text-xl hover:text-lime" aria-label={`One fewer ${product.title}`}
                          onClick={() => updateQuantity(key, line.quantity - 1)}>−</button>
                        <span className="w-7 text-center font-bold" aria-live="polite">{line.quantity}</span>
                        <button type="button" className="h-10 w-10 text-xl hover:text-lime" aria-label={`One more ${product.title}`}
                          onClick={() => updateQuantity(key, line.quantity + 1)}>+</button>
                      </div>
                      <button type="button" className="link text-sm" onClick={() => removeFromCart(key)}>Remove</button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <aside className="card p-6">
            <h2 className="font-display text-2xl font-bold">Order total</h2>
            <dl className="mt-4 space-y-2">
              <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-bold">${totals.subtotal.toFixed(2)}</dd></div>
              <div className="flex justify-between"><dt>Shipping</dt><dd className="font-bold">{totals.freeShipping ? "Free" : "Added at checkout"}</dd></div>
            </dl>
            {!totals.freeShipping && <p className="mt-3 text-sm text-lime">Add {money(totals.toFreeShipping)} more for free shipping.</p>}
            <button type="button" disabled className="btn mt-6 w-full">Checkout opens soon</button>
            <p className="mt-3 text-sm text-steel">We aren&apos;t taking orders yet. Your cart is saved in this browser.</p>
          </aside>
        </div>
      )}
    </section>
  );
}
