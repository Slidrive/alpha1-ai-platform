import type { Metadata } from "next";
import Link from "next/link";
import LogoReveal from "@/components/LogoReveal";
import ProductArt from "@/components/ProductArt";
import ProductCard from "@/components/ProductCard";
import { catalog } from "@/lib/catalog";
import { CATEGORIES, getProduct, type Category } from "@/lib/products";

export const metadata: Metadata = { title: { absolute: "Gen X Vitamins: supplements that earn their keep" } };
export const dynamic = "force-dynamic";

const BLURB = {
  Supplements: "Our line and the brands you know: vitamins, 5-HTP, amino acids, protein.",
  Apparel: "Tee, hoodie and joggers with the new X.",
  "Bottles & Gear": "Insulated bottle and a leak-proof shaker.",
};

const PROMISES = [
  { h: "The whole label, up front", p: "You see every ingredient and amount before you pay. If the panel isn't posted, the product isn't on sale." },
  { h: "No proprietary blends", p: "A blend with one combined weight tells you nothing. We won't sell one." },
  { h: "Leave when you want", p: "Monthly delivery is optional and easy to cancel. No phone call, no pitch." },
];

export default function VitaminsPage() {
  const list = catalog();
  const getProductsByCategory = (c: Category) => list.filter((p) => p.category === c);
  const womens = getProduct("womens-daily-multi", list)!;

  return (
    <>
      <section className="overflow-hidden">
        <div className="container-x grid items-center gap-4 pb-12 lg:min-h-[640px] lg:grid-cols-[1fr_1.05fr] lg:py-6">
          <LogoReveal className="mx-auto w-full max-w-[420px] lg:order-2 lg:max-w-none" />
          <div>
            <h1 className="font-display text-[2.6rem] font-bold sm:text-6xl">Supplements that earn their keep.</h1>
            <p className="mt-5 max-w-lg text-xl text-steel">
              Vitamins, protein, apparel and gear for people who read the label before they buy the bottle.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-lime text-lg">Shop everything</Link>
              <Link href="/program" className="btn btn-line text-lg">Plan a monthly box</Link>
            </div>
          </div>
        </div>
      </section>
      <div className="edge" />

      <section className="container-x pt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-4xl font-bold sm:text-5xl">The supplement line</h2>
          <Link href="/shop?category=Supplements" className="link">See all supplements</Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {["daily-core-multi", "gen-x-5-htp", "gen-x-bcaa", "gen-x-magnesium"].map((h) => getProduct(h, list)!).map((p) => <ProductCard key={p.handle} product={p} />)}
        </div>
      </section>

      <section className="container-x pt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-4xl font-bold sm:text-5xl">Brands you already take</h2>
          <Link href="/shop?category=Supplements" className="link">See every brand</Link>
        </div>
        <p className="mt-3 max-w-2xl text-xl text-steel">Get your usual. If you&apos;re curious, put our version in the same cart and the first bottle is 30% off.</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {["nature-made-d3", "now-5-htp", "on-gold-standard-whey", "now-amino-9"].map((h) => <ProductCard key={h} product={getProduct(h, list)!} />)}
        </div>
      </section>

      <section className="container-x pt-24">
        <div className="card grid items-center md:grid-cols-2">
          <div className="stage stage-pink h-[380px] sm:h-[480px]">
            <ProductArt product={womens} className="h-[340px] w-auto sm:h-[430px]" />
          </div>
          <div className="p-7 sm:p-12">
            <h2 className="font-display text-4xl font-bold sm:text-5xl">The women&apos;s line. Same X, in pink.</h2>
            <p className="mt-4 text-xl text-steel">It starts with a daily multivitamin. The same rules apply: whole label, no mystery blends.</p>
            <Link href={`/product/${womens.handle}`} className="btn btn-pink mt-7 text-lg">See {womens.title}</Link>
          </div>
        </div>
      </section>

      <section className="carbon mt-24 py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <h2 className="font-display text-4xl font-bold sm:text-5xl">You grew up being sold to. So did we.</h2>
          <dl className="space-y-7">
            {PROMISES.map((v) => (
              <div key={v.h}>
                <dt className="font-display text-2xl font-bold text-lime">{v.h}</dt>
                <dd className="mt-1 max-w-xl text-lg">{v.p}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="container-x pt-20">
        <h2 className="font-display text-4xl font-bold sm:text-5xl">Shop by category</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {CATEGORIES.map((c) => (
            <Link key={c} href={`/shop?category=${encodeURIComponent(c)}`} className="card group">
              <div className="stage h-64">
                <ProductArt product={getProductsByCategory(c)[0]} className="h-60 w-auto transition duration-300 group-hover:scale-105" />
              </div>
              <div className="p-6">
                <h3 className="font-display text-2xl font-bold">{c}</h3>
                <p className="mt-1 text-steel">{BLURB[c]}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
