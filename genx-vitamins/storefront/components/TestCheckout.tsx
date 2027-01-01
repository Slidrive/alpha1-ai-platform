"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { cartTotals, readCart, type CartLine } from "@/lib/cart";
import { fullName, type Product } from "@/lib/products";

const FIELDS = [
  { name: "email", label: "Email", type: "email", wide: true },
  { name: "name", label: "Full name", wide: true },
  { name: "line1", label: "Street address", wide: true },
  { name: "city", label: "City", wide: true },
  { name: "state", label: "State (2 letters)", pattern: "[A-Za-z]{2}", maxLength: 2 },
  { name: "postalCode", label: "ZIP code", pattern: "\\d{5}(-\\d{4})?", inputMode: "numeric" as const },
];

export default function TestCheckout({ catalog }: { catalog: Product[] }) {
  const [lines, setLines] = useState<CartLine[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => setLines(readCart()), []);
  const totals = cartTotals(lines ?? [], catalog);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/checkout/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, lines, adult: form.adult === "on" }),
        signal: AbortSignal.timeout(30_000),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error(data.error);
      window.location.assign(data.url);
    } catch (err) {
      setError((err instanceof Error && err.name === "Error" && err.message) || "The practice order didn't go through. Try again.");
      setBusy(false);
    }
  };

  return (
    <section className="container-x min-h-[50vh] pt-12">
      <h1 className="font-display text-5xl font-bold">Practice checkout</h1>
      <p className="mt-4 max-w-xl text-lg text-amber">Nothing is charged and nothing ships. Use made-up details.</p>
      {lines && !totals.count && <p className="mt-8 text-xl">Your cart is empty. <Link href="/shop" className="link">Shop everything</Link></p>}
      {totals.count > 0 && (
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_360px]">
          <form onSubmit={submit} className="card grid grid-cols-2 gap-5 p-6 sm:p-8">
            {FIELDS.map(({ label, wide, ...f }) => (
              <label key={f.name} className={`font-semibold ${wide ? "col-span-2" : ""}`}>{label}<input required {...f} className="field mt-1" /></label>
            ))}
            <label className="col-span-2 flex items-start gap-3"><input type="checkbox" name="adult" required className="mt-1 h-5 w-5 accent-lime" />I&apos;m 18 or older.</label>
            <button type="submit" disabled={busy} className="btn btn-lime col-span-2 text-lg">
              {busy ? "Placing order" : `Place practice order, $${totals.total.toFixed(2)}`}
            </button>
            {error && <p role="alert" className="col-span-2 text-amber">{error}</p>}
          </form>
          <aside className="card p-6">
            <h2 className="font-display text-2xl font-bold">Your order</h2>
            <ul className="mt-4 space-y-2">
              {totals.detailed.map((d, i) => (
                <li key={i} className="flex justify-between gap-3">
                  <span>{d.line.quantity} × {fullName(d.product)}{d.line.size && `, ${d.line.size}`}{d.line.subscription && ", monthly"}</span>
                  <span className="font-bold">${d.lineTotal.toFixed(2)}</span>
                </li>
              ))}
              <li className="flex justify-between"><span>Shipping</span><span className="font-bold">{totals.freeShipping ? "Free" : `$${totals.shipping.toFixed(2)}`}</span></li>
            </ul>
            <Link href="/cart" className="link mt-5 inline-block">Change cart</Link>
          </aside>
        </div>
      )}
    </section>
  );
}
