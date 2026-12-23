import Link from "next/link";
import type { Product } from "@/lib/products";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/product/${product.handle}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-mist bg-white transition hover:-translate-y-1 hover:border-ink hover:shadow-xl"
    >
      <div
        className="relative aspect-[4/5] overflow-hidden"
        style={{ background: product.bottleHue }}
      >
        {/* mini bottle */}
        <div className="absolute inset-0 grid place-items-center">
          <svg viewBox="0 0 200 320" className="h-4/5 w-auto drop-shadow-xl">
            <rect x="62" y="18" width="76" height="40" rx="6" fill={product.accentHex} />
            <rect x="70" y="58" width="60" height="18" fill={product.bottleHue} />
            <rect x="40" y="76" width="120" height="228" rx="16" fill={product.bottleHue} />
            <rect x="40" y="130" width="120" height="118" fill={product.accentHex} />
            <text
              x="100"
              y="162"
              textAnchor="middle"
              fontFamily="Space Grotesk, Inter, sans-serif"
              fontWeight="800"
              fontSize="14"
              fill="#0E0E10"
              letterSpacing="2"
            >
              GEN X
            </text>
            <text
              x="100"
              y="190"
              textAnchor="middle"
              fontFamily="Space Grotesk, Inter, sans-serif"
              fontWeight="900"
              fontSize="22"
              fill="#0E0E10"
            >
              {product.title.split(" ")[0].toUpperCase()}
            </text>
            <line x1="60" y1="200" x2="140" y2="200" stroke="#0E0E10" strokeWidth="1.5" />
            <text
              x="100"
              y="228"
              textAnchor="middle"
              fontFamily="Inter, sans-serif"
              fontWeight="700"
              fontSize="9"
              fill="#0E0E10"
              letterSpacing="2"
            >
              {product.servings} SERVINGS
            </text>
          </svg>
        </div>
        <span
          className="chip absolute left-3 top-3"
          style={{ background: product.accentHex, color: "#0E0E10" }}
        >
          {product.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="font-display text-xl font-bold tracking-tightest">{product.title}</h3>
        <p className="line-clamp-2 text-sm text-ash">{product.tagline}</p>
        <div className="mt-auto flex items-end justify-between pt-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-widest text-ash/70">
              One-time
            </div>
            <div className="font-display text-2xl font-black">${product.price}</div>
          </div>
          <div className="text-right">
            <div className="text-[11px] font-semibold uppercase tracking-widest text-blood">
              Subscribe
            </div>
            <div className="font-display text-xl font-black text-blood">
              ${product.subscriptionPrice}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
