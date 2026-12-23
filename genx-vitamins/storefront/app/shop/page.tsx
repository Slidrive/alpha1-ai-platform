import AdReel from "@/components/AdReel";
import ProductCard from "@/components/ProductCard";
import { PRODUCTS, CATEGORIES, type Product } from "@/lib/products";
import Link from "next/link";

export const dynamic = "force-dynamic";

type ShopPageProps = {
  searchParams: Promise<{ category?: string }>;
};

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const { category } = await searchParams;
  const active = (category && (CATEGORIES as string[]).includes(category) ? category : null) as
    | Product["category"]
    | null;
  const list = active ? PRODUCTS.filter((p) => p.category === active) : PRODUCTS;

  return (
    <>
      <section className="container-x pt-6">
        <AdReel
          variant="category"
          eyebrow={active ?? "The full stack"}
          copyFrames={[
            active ? `${active}.` : "Every bottle. One scroll.",
            "Clinical doses. No proprietary blends.",
          ]}
          subhead="Twelve supplements. Every one of them at the dose the research actually used."
          accentHex={active === "Performance Fuel" ? "#FF4D1C" : "#C6FF3D"}
          bottleHue={active === "Performance Fuel" ? "#2a1510" : "#1a1a1e"}
        />
      </section>

      {/* Filters */}
      <section className="container-x mt-10">
        <div className="flex flex-wrap gap-2">
          <Link
            href="/shop"
            className={`chip border transition ${
              !active ? "bg-ink text-lime" : "border-ink text-ink hover:bg-ink hover:text-lime"
            }`}
          >
            All
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c}
              href={`/shop?category=${encodeURIComponent(c)}`}
              className={`chip border transition ${
                active === c
                  ? "bg-ink text-lime"
                  : "border-ink text-ink hover:bg-ink hover:text-lime"
              }`}
            >
              {c}
            </Link>
          ))}
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((p) => (
            <ProductCard key={p.handle} product={p} />
          ))}
        </div>
      </section>
    </>
  );
}
