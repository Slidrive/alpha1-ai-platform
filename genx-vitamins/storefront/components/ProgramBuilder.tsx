"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import EmailSignup from "./EmailSignup";
import ProductArt from "./ProductArt";
import { money, type Product } from "@/lib/products";
import { dates, quote, type Pay } from "@/lib/program";
import { usd } from "@/lib/text";

const ROUTINES = [
  { name: "Daily health", items: ["daily-core-multi"] },
  { name: "Women's daily", items: ["womens-daily-multi"] },
  { name: "Strength", items: ["daily-core-multi", "gen-x-whey-protein"] },
  { name: "Recovery", items: ["recovery-stack", "joint-support"] },
];
const LENGTHS = [1, 3, 6];
const day = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default function ProgramBuilder({ products }: { products: Product[] }) {
  const [picked, setPicked] = useState(ROUTINES[2].items);
  const [months, setMonths] = useState(6);
  const [pay, setPay] = useState<Pay>("monthly");
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);

  const items = products.filter((p) => picked.includes(p.handle));
  const way: Pay = months === 1 ? "once" : months < 6 && pay === "prepaid" ? "monthly" : pay;
  const q = quote(items, months, way);
  const ways = (months === 1 ? ["once"] : months === 6 ? ["once", "monthly", "prepaid"] : ["once", "monthly"]) as Pay[];
  const label: Record<Pay, [string, string]> = {
    once: [months === 1 ? "One month" : "One month at a time", "No discount. Order again when you want."],
    monthly: ["Pay monthly", "20% off. Charged and shipped every 30 days."],
    prepaid: ["Pay for 6 months now", "25% off. One payment, one box a month."],
  };
  const same = (a: string[]) => a.length === picked.length && a.every((h) => picked.includes(h));
  const twoMultis = picked.includes("daily-core-multi") && picked.includes("womens-daily-multi");

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1fr_400px]">
      <div className="space-y-12">
        <fieldset>
          <legend className="font-display text-3xl font-bold text-white">1. Pick a routine</legend>
          <div className="mt-4 flex flex-wrap gap-2">
            {ROUTINES.map((r) => <label key={r.name} className={`option !py-2.5 ${same(r.items) ? "option-on" : ""}`}><input type="radio" name="routine" className="sr-only" checked={same(r.items)} onChange={() => setPicked(r.items)} /><span className="font-bold">{r.name}</span></label>)}
          </div>
        </fieldset>
        <fieldset>
          <legend className="font-display text-3xl font-bold text-white">2. Change anything in the box</legend>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {products.map((p) => {
              const on = picked.includes(p.handle);
              return (
                <label key={p.handle} className={`option !flex-row items-center gap-4 ${on ? "option-on" : ""}`}>
                  <input type="checkbox" className="h-5 w-5 accent-lime" checked={on} onChange={() => setPicked((x) => (on ? x.filter((h) => h !== p.handle) : [...x, p.handle]))} />
                  <ProductArt product={p} className="h-20 w-auto" />
                  <span><b className="block text-white">{p.title}</b><span className="text-steel">{money(p.price)} a month</span></span>
                </label>
              );
            })}
          </div>
          {twoMultis && <p role="alert" className="mt-3 text-amber">That&apos;s two multivitamins with many of the same ingredients. Pick one.</p>}
          {items.filter((p) => p.caution).map((p) => <p key={p.handle} className="mt-3 border-l-4 border-amber pl-4 text-sm"><b className="text-amber">{p.title}:</b> {p.caution}</p>)}
          <p className="mt-3 text-sm text-steel">A plan works without supplements too. Talk to your doctor first if you take medication, have a health condition, or are pregnant or nursing.</p>
        </fieldset>
        <fieldset>
          <legend className="font-display text-3xl font-bold text-white">3. How long?</legend>
          <div className="mt-4 flex flex-wrap gap-2">{LENGTHS.map((n) => <label key={n} className={`option !py-2.5 ${months === n ? "option-on" : ""}`}><input type="radio" name="months" className="sr-only" checked={months === n} onChange={() => setMonths(n)} /><span className="font-bold">{n} {n === 1 ? "month" : "months"}</span></label>)}</div>
        </fieldset>
        <fieldset>
          <legend className="font-display text-3xl font-bold text-white">4. How do you want to pay?</legend>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {ways.map((w) => (
              <label key={w} className={`option ${way === w ? "option-on" : ""}`}>
                <input type="radio" name="pay" className="sr-only" checked={way === w} onChange={() => setPay(w)} />
                <span className="font-bold">{label[w][0]}</span><span className="font-display text-2xl font-bold text-white">{usd(quote(items, months, w).total)}</span><span className="text-sm text-steel">{label[w][1]}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <aside className="card p-6 lg:sticky lg:top-24" aria-label="Full price">
        <h2 className="font-display text-2xl font-bold">The whole price</h2>
        {items.length === 0 ? <p className="mt-3 text-steel">Your box is empty. Add a product to see the price.</p> : (
          <>
            <p className="mt-3 text-steel">Each box: {items.map((p) => p.title).join(", ")}</p>
            <dl className="mt-4 space-y-2" aria-live="polite">
              {[["Each month", usd(q.box)], ["Shipping per box", q.shipping ? usd(q.shipping) : "Free"], ["Boxes", String(months)], ["Number of charges", String(q.charges)], ...(q.saved ? [["You save", usd(q.saved)]] : [])].map(([k, v]) => <div key={k} className="flex justify-between"><dt>{k}</dt><dd className="font-bold">{v}</dd></div>)}
              <div className="flex items-baseline justify-between border-t border-white/15 pt-3"><dt className="text-lg font-bold">Total</dt><dd className="font-display text-4xl font-bold text-lime" data-testid="total">{usd(q.total)}</dd></div>
            </dl>
            <p className="mt-1 text-sm text-steel">Plus sales tax where it applies.</p>
            {today && way !== "once" && <p className="mt-4 text-sm">If you started today, you&apos;d be charged {way === "prepaid" ? `once, on ${day(today)}` : `on ${dates(today, months).map(day).join("; ")}`}.</p>}
            <ul className="mt-4 space-y-2 border-t border-white/15 pt-4 text-sm">
              <li>{way === "once" ? "You're charged for one month. Nothing repeats." : "Your price is locked until the program ends. Then it stops, unless you say yes to another."}</li>
              {way !== "once" && <li>Skip or cancel online. We email you before every box{way === "prepaid" ? ", and refund boxes that haven't shipped" : " and every charge"}.</li>}
            </ul>
          </>
        )}
        <div className="mt-6 border-t border-white/15 pt-5">
          <p className="mb-3 font-semibold">Programs aren&apos;t open yet. Want an email when they are?</p>
          <EmailSignup list="program" button="Tell me" />
          <p className="mt-3 text-sm text-steel">Your picks aren&apos;t saved. You can <Link href="/shop" className="link">look at each product</Link> now.</p>
        </div>
      </aside>
    </div>
  );
}
