import type { Metadata } from "next";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES, PRODUCTS } from "@/lib/products";

export const metadata: Metadata = { title: "Shop" };

type Props = { searchParams: Promise<{ category?: string | string[] }> };

export default async function ShopPage({ searchParams }: Props) {
  const { category } = await searchParams;
  const active = CATEGORIES.find((c) => c === category);
  const list = active ? PRODUCTS.filter((p) => p.category === active) : PRODUCTS;
  const tabs = [{ label: "All", href: "/shop", on: !active }].concat(
    CATEGORIES.map((c) => ({ label: c, href: `/shop?category=${encodeURIComponent(c)}`, on: active === c })),
  );

  return (
    <section className="container-x pt-12">
      <h1 className="font-display text-5xl font-bold">{active ?? "Shop everything"}</h1>
      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Categories">
        {tabs.map((t) => (
          <Link key={t.label} href={t.href} aria-current={t.on ? "page" : undefined}
            className={`btn !px-5 !py-2 ${t.on ? "btn-lime" : "btn-line"}`}>{t.label}</Link>
        ))}
      </nav>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => <ProductCard key={p.handle} product={p} />)}
      </div>
    </section>
  );
}
