import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCart from "@/components/AddToCart";
import ProductArt from "@/components/ProductArt";
import ProductCard from "@/components/ProductCard";
import { PRODUCTS, getProduct } from "@/lib/products";

type Props = { params: Promise<{ handle: string }> };

export const generateStaticParams = () => PRODUCTS.map((p) => ({ handle: p.handle }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).handle);
  return p ? { title: p.title, description: p.tagline } : {};
}

export default async function ProductPage({ params }: Props) {
  const product = getProduct((await params).handle);
  if (!product) notFound();
  const related = PRODUCTS.filter((p) => p.category === product.category && p !== product).slice(0, 3);

  return (
    <>
      <section className="container-x grid gap-10 pt-10 md:grid-cols-2">
        <div>
          <div className={`stage aspect-square ${product.womens ? "stage-pink" : ""}`}><ProductArt product={product} className="h-[90%] w-auto" /></div>
          <p className="mt-2 text-sm text-steel">Concept image. The final product may look different.</p>
        </div>
        <div>
          <Link href={`/shop?category=${encodeURIComponent(product.category)}`} className="link">{product.category}</Link>
          <h1 className="mt-2 font-display text-5xl font-bold">{product.title}</h1>
          <p className="mt-4 text-xl">{product.tagline}</p>
          <ul className={`mb-8 mt-5 flex flex-wrap gap-x-6 gap-y-1 font-semibold ${product.womens ? "text-pink" : "text-lime"}`}>
            {product.highlights.map((h) => <li key={h}>{h}</li>)}
          </ul>
          <AddToCart product={product} />
          {product.category === "Supplements" && (
            <div className="mt-8 bg-white p-5 text-black">
              <h2 className="border-b-8 border-black pb-1 font-display text-2xl font-bold !text-black">Supplement Facts</h2>
              <p className="pt-3">
                The full panel from the manufacturer goes here before this product goes on sale: serving size, every
                ingredient, every amount.
              </p>
              <p className="pt-3 text-sm">
                Talk to your doctor before starting a supplement, especially if you take medication, have a health
                condition, or are pregnant or nursing.
              </p>
            </div>
          )}
        </div>
      </section>
      <section className="container-x pt-20">
        <h2 className="font-display text-3xl font-bold">More {product.category.toLowerCase()}</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((p) => <ProductCard key={p.handle} product={p} />)}
        </div>
      </section>
    </>
  );
}
