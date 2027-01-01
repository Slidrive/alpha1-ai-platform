import type { Metadata } from "next";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { catalog } from "@/lib/catalog";
import { BRANDS, CATEGORIES, GOALS } from "@/lib/products";

export const metadata: Metadata = { title: "Shop" };
export const dynamic = "force-dynamic";

const SORTS = { featured: "Featured", low: "Price, low to high", high: "Price, high to low", name: "Name" };
/** Departments still being sourced. Nothing here is for sale or promised by date. */
const COMING = ["Yoga mats and blocks", "Resistance bands", "Protein bars and healthy snacks", "Natural body care", "Probiotics with every amount listed"];

type Query = { category?: string; goal?: string; brand?: string; q?: string; sort?: string };
type Props = { searchParams: Promise<Record<keyof Query, string | string[] | undefined>> };

export default async function ShopPage({ searchParams }: Props) {
  const raw = await searchParams;
  const get = (k: keyof Query) => (typeof raw[k] === "string" ? (raw[k] as string) : undefined);
  const category = CATEGORIES.find((c) => c === get("category"));
  const goal = GOALS.find((g) => g === get("goal"));
  const brand = [...BRANDS, "Gen X"].find((b) => b === get("brand"));
  const q = (get("q") ?? "").trim().slice(0, 60);
  const sort = get("sort") ?? "featured";
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = catalog().filter((p) => {
    const hay = [p.brand ?? "gen x", p.title, p.tagline, p.contains ?? "", p.category, ...p.highlights, ...p.goals].join(" ").toLowerCase();
    return (!category || p.category === category) && (!goal || p.goals.includes(goal)) && (!brand || (p.brand ?? "Gen X") === brand) && words.every((w) => hay.includes(w));
  });
  if (sort === "low") list.sort((a, b) => a.price - b.price);
  if (sort === "high") list.sort((a, b) => b.price - a.price);
  if (sort === "name") list.sort((a, b) => a.title.localeCompare(b.title));

  const href = (change: Query) => {
    const u = new URLSearchParams(Object.entries({ category, goal, brand, q, sort: sort === "featured" ? undefined : sort, ...change }).filter((e): e is [string, string] => Boolean(e[1])));
    return u.size ? `/shop?${u}` : "/shop";
  };
  const tabs = [{ label: "All", to: undefined, on: !category }, ...CATEGORIES.map((c) => ({ label: c as string, to: c as string | undefined, on: category === c }))];

  return (
    <>
      <section className="container-x pt-12">
        <h1 className="font-display text-5xl font-bold">{goal ?? brand ?? category ?? "Shop everything"}</h1>
        <form action="/shop" className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto_auto]" role="search">
          {category && <input type="hidden" name="category" value={category} />}
          {goal && <input type="hidden" name="goal" value={goal} />}
          {brand && <input type="hidden" name="brand" value={brand} />}
          <input type="search" name="q" defaultValue={q} placeholder="Search, like 5-HTP or magnesium" aria-label="Search products" className="field" />
          <select name="sort" defaultValue={sort} aria-label="Sort by" className="field">{Object.entries(SORTS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <button className="btn btn-lime">Search</button>
        </form>
        <nav className="mt-5 flex flex-wrap gap-2" aria-label="Categories">
          {tabs.map((t) => <Link key={t.label} href={href({ category: t.to })} aria-current={t.on ? "page" : undefined} className={`btn !px-5 !py-2 ${t.on ? "btn-lime" : "btn-line"}`}>{t.label}</Link>)}
        </nav>
        <nav className="mt-4 flex flex-wrap items-baseline gap-x-5 gap-y-2" aria-label="Shop by goal">
          <span className="text-steel">Shop by goal:</span>
          {GOALS.map((g) => <Link key={g} href={href({ goal: g === goal ? undefined : g })} aria-current={g === goal ? "page" : undefined} className={`font-semibold underline-offset-4 hover:text-lime ${g === goal ? "text-lime underline" : "text-sky"}`}>{g}</Link>)}
        </nav>
        <nav className="mt-3 flex flex-wrap items-baseline gap-x-5 gap-y-2" aria-label="Shop by brand">
          <span className="text-steel">Shop by brand:</span>
          {["Gen X", ...BRANDS].map((b) => <Link key={b} href={href({ brand: b === brand ? undefined : b })} aria-current={b === brand ? "page" : undefined} className={`font-semibold underline-offset-4 hover:text-lime ${b === brand ? "text-lime underline" : "text-sky"}`}>{b}</Link>)}
        </nav>
        {list.length ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <ProductCard key={p.handle} product={p} />)}</div>
        ) : (
          <div className="mt-10"><p className="text-xl">Nothing matches that.</p><Link href="/shop" className="btn btn-lime mt-5">Show everything</Link></div>
        )}
      </section>
      <p className="container-x pt-8 text-sm text-steel">Brand names belong to their owners. They don&apos;t sponsor or endorse us.</p>
      <section className="container-x pt-16">
        <h2 className="font-display text-3xl font-bold">What we&apos;re adding</h2>
        <p className="mt-3 max-w-2xl text-steel">We&apos;re choosing US suppliers for these now. They go on the shelf when they pass <Link href="/quality" className="link">our checks</Link>.</p>
        <ul className="mt-5 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">{COMING.map((c) => <li key={c} className="border-t border-white/15 py-3 font-semibold">{c}</li>)}</ul>
      </section>
    </>
  );
}
