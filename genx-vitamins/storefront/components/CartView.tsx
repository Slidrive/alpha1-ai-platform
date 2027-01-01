"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProductArt from "@/components/ProductArt";
import { cartTotals, lineKey, markCheckoutStarted, readCart, removeFromCart, updateQuantity, type CartLine } from "@/lib/cart";
import { money, notOnSale, type Product } from "@/lib/products";
import type { CheckoutMode } from "@/lib/checkout-mode";

export default function CartView({ mode, catalog }: { mode: CheckoutMode; catalog: Product[] }) {
  const [busy, setBusy] = useState(false);
  const [adult, setAdult] = useState(false);
  const [error, setError] = useState("");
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

  const totals = cartTotals(lines ?? [], catalog);
  const blocked = mode === "stripe-live" && totals.detailed.some((d) => notOnSale(d.product, d.line.subscription));

  const checkout = async () => {
    if (!adult) return setError("Check the box to confirm you're 18 or older.");
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines, adult }),
        signal: AbortSignal.timeout(30_000),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error(data.error);
      markCheckoutStarted();
      window.location.assign(data.url);
    } catch (e) {
      setError((e instanceof Error && e.name === "Error" && e.message) || "Checkout didn't open. You haven't been charged. Try again.");
      setBusy(false);
    }
  };

  // Coming back with the browser's Back button can restore this page mid-click.
  useEffect(() => {
    const reset = () => setBusy(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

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
                    {mode === "stripe-live" && notOnSale(product, line.subscription) && (
                      <p className="text-sm text-amber">{notOnSale(product, line.subscription)}</p>
                    )}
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
              <div className="flex justify-between"><dt>Shipping</dt><dd className="font-bold">{totals.freeShipping ? "Free" : `$${totals.shipping.toFixed(2)}`}</dd></div>
              <div className="flex justify-between border-t border-white/15 pt-2 text-lg"><dt className="font-bold">Total</dt><dd className="font-bold">${totals.total.toFixed(2)}</dd></div>
            </dl>
            {!totals.freeShipping && <p className="mt-3 text-sm text-lime">Add {money(totals.toFreeShipping)} more for free shipping.</p>}
            {mode === "off" ? (
              <>
                <button type="button" disabled className="btn mt-6 w-full">Checkout opens soon</button>
                <p className="mt-3 text-sm text-steel">We aren&apos;t taking orders yet. Your cart is saved in this browser.</p>
              </>
            ) : (
              <>
                <label className="mt-5 flex items-start gap-3"><input type="checkbox" checked={adult} onChange={(e) => { setAdult(e.target.checked); setError(""); }} className="mt-1 h-5 w-5 accent-lime" />I&apos;m 18 or older.</label>
                <button type="button" onClick={checkout} disabled={busy || blocked} className="btn btn-lime mt-4 w-full text-lg">
                  {busy ? "Opening checkout" : "Check out"}
                </button>
                <p className="mt-3 text-sm text-steel">
                  {mode === "test" ? "Practice checkout. No card, no charge, nothing ships."
                    : blocked ? "Remove the items marked above to check out."
                    : "Any sales tax is added on the next page. You pay on Stripe's secure page."}
                </p>
              </>
            )}
            {new Set(totals.detailed.map((d) => d.product.supplier)).size > 1 && <p className="mt-3 text-sm text-steel">These items come from different makers, so they&apos;ll arrive in separate packages.</p>}
            {error && <p role="alert" className="mt-3 text-sm text-amber">{error}</p>}
          </aside>
        </div>
      )}
    </section>
  );
}
