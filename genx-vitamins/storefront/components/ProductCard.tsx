import Link from "next/link";
import { canSubscribe, money, subscriptionPrice, type Product } from "@/lib/products";
import ProductArt from "./ProductArt";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/product/${product.handle}`} className="card group flex flex-col">
      <div className={`stage aspect-square ${product.womens ? "stage-pink" : ""}`}>
        <ProductArt product={product} className="h-[86%] w-auto transition duration-300 group-hover:scale-105" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="font-display text-xl font-bold">{product.brand && <span className="block text-base text-sky">{product.brand}</span>}{product.title}</h3>
        <p className="text-sm text-steel">{product.tagline}</p>
        <div className="mt-auto flex items-baseline justify-between pt-3">
          <span className="font-display text-2xl font-bold">{money(product.price)}</span>
          {canSubscribe(product) && (
            <span className={`text-sm font-semibold ${product.womens ? "text-pink" : "text-lime"}`}>{money(subscriptionPrice(product))} monthly</span>
          )}
          {product.sizes && <span className="text-sm text-steel">{product.sizes[0]} to {product.sizes.at(-1)}</span>}
        </div>
      </div>
    </Link>
  );
}
