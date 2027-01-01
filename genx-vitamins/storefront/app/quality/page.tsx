import type { Metadata } from "next";
import Link from "next/link";
import { catalog } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Quality", description: "What a product has to pass before we sell it." };

const MUST = [
  ["The full label", "Every ingredient and every amount. No proprietary blends."],
  ["A clean facility", "Made in a plant that follows federal good manufacturing rules, with a lab certificate or an outside test."],
  ["A sample in our hands", "We order it, open it and check it before you can buy it."],
  ["A known source", "Straight from the maker or an authorized distributor. Never a marketplace reseller."],
  ["Plain warnings", "Allergens and who shouldn't take it, on the product page."],
];
const NEVER = ["Banned stimulants", "Weight-loss or appetite pills", "“Detox” products", "Anything that claims to treat or cure a disease"];

export default function QualityPage() {
  return (
    <article className="container-x pt-14">
      <h1 className="max-w-3xl font-display text-5xl font-bold sm:text-6xl">Nothing goes on the shelf until it passes.</h1>
      <p className="mt-5 max-w-2xl text-xl text-steel">Our own products take the same test as everyone else&apos;s.{!catalog().some((p) => p.live) && " None has finished it yet, which is why the store isn't open."}</p>
      <div className="mt-12 grid gap-14 lg:grid-cols-[1.5fr_1fr]">
        <dl className="space-y-6">{MUST.map(([h, p]) => <div key={h} className="border-t border-white/15 pt-5"><dt className="font-display text-2xl font-bold text-lime">{h}</dt><dd className="mt-1 text-lg">{p}</dd></div>)}</dl>
        <div>
          <h2 className="font-display text-3xl font-bold">What we won&apos;t sell</h2>
          <ul className="mt-4 space-y-3 text-lg">{NEVER.map((n) => <li key={n} className="border-l-4 border-amber pl-4">{n}</li>)}</ul>
          <h2 className="mt-12 font-display text-3xl font-bold">Want the lab certificate?</h2>
          <p className="mt-3 text-lg">Once a product is on sale, send us its name and the lot number on the bottle.</p>
          <Link href="/contact" className="btn btn-line mt-5">Ask for a certificate</Link>
        </div>
      </div>
    </article>
  );
}
