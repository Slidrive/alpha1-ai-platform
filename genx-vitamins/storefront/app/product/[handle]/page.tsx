import { notFound } from "next/navigation";
import Link from "next/link";
import AdReel from "@/components/AdReel";
import AddToCart from "@/components/AddToCart";
import ProductCard from "@/components/ProductCard";
import { PRODUCTS, getProduct } from "@/lib/products";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ handle: p.handle }));
}

type Props = { params: Promise<{ handle: string }> };

export default async function ProductPage({ params }: Props) {
  const { handle } = await params;
  const product = getProduct(handle);
  if (!product) notFound();

  const related = PRODUCTS.filter(
    (p) => p.category === product.category && p.handle !== product.handle,
  ).slice(0, 3);

  return (
    <>
      {/* Product ad reel */}
      <section className="container-x pt-6">
        <AdReel
          variant="product"
          product={product}
          eyebrow={product.category}
          copyFrames={[product.title.toUpperCase(), product.tagline]}
          subhead={product.description}
          cta={{ label: `Buy — $${product.price}`, href: `#buy` }}
          marquee={product.stack}
        />
      </section>

      {/* Buy box + details */}
      <section id="buy" className="container-x mt-16 grid gap-12 md:grid-cols-2">
        <div>
          <div
            className="aspect-square overflow-hidden rounded-3xl"
            style={{ background: product.bottleHue }}
          >
            <div className="grid h-full place-items-center">
              <svg viewBox="0 0 200 320" className="h-5/6 w-auto drop-shadow-2xl">
                <rect x="62" y="18" width="76" height="40" rx="6" fill={product.accentHex} />
                <rect x="70" y="58" width="60" height="18" fill={product.bottleHue} />
                <rect x="40" y="76" width="120" height="228" rx="16" fill={product.bottleHue} />
                <rect x="40" y="130" width="120" height="118" fill={product.accentHex} />
                <text
                  x="100"
                  y="160"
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
                  y="188"
                  textAnchor="middle"
                  fontFamily="Space Grotesk, Inter, sans-serif"
                  fontWeight="900"
                  fontSize="20"
                  fill="#0E0E10"
                >
                  {product.title.toUpperCase()}
                </text>
                <line x1="60" y1="198" x2="140" y2="198" stroke="#0E0E10" strokeWidth="1.5" />
                <text
                  x="100"
                  y="220"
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
          </div>
        </div>

        <div>
          <div className="chip bg-ink text-lime">{product.category}</div>
          <h1 className="mt-3 font-display text-5xl font-black tracking-tightest">
            {product.title}
          </h1>
          <p className="mt-2 text-lg text-ash">{product.tagline}</p>
          <p className="mt-6 text-base text-ink/80">{product.description}</p>

          <div className="my-8 grid grid-cols-3 gap-3 rounded-2xl bg-mist/60 p-4 text-sm">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-ash/70">
                Servings
              </div>
              <div className="font-display text-xl font-black">{product.servings}</div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-ash/70">
                Dose
              </div>
              <div className="font-semibold">{product.dose}</div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-ash/70">
                Form
              </div>
              <div className="font-semibold">
                {product.dose.includes("scoop") ? "Powder" : "Capsule"}
              </div>
            </div>
          </div>

          <AddToCart product={product} />

          {/* Stack */}
          <div className="mt-10">
            <div className="chip bg-lime text-ink">What's in it</div>
            <ul className="mt-3 flex flex-wrap gap-2">
              {product.stack.map((s) => (
                <li
                  key={s}
                  className="rounded-full border border-ink/20 bg-white px-3 py-1 text-sm"
                >
                  {s}
                </li>
              ))}
            </ul>
          </div>

          {/* Facts */}
          <div className="mt-10">
            <div className="chip bg-ink text-lime">Supplement facts</div>
            <div className="mt-3 overflow-hidden rounded-2xl border border-ink">
              <table className="w-full text-sm">
                <thead className="bg-ink text-bone">
                  <tr>
                    <th className="px-4 py-2 text-left font-bold uppercase tracking-widest">
                      Ingredient
                    </th>
                    <th className="px-4 py-2 text-right font-bold uppercase tracking-widest">
                      Amount
                    </th>
                    <th className="px-4 py-2 text-right font-bold uppercase tracking-widest">
                      %DV
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {product.nutritionFacts.map((f) => (
                    <tr key={f.name} className="border-t border-mist">
                      <td className="px-4 py-2 font-semibold">{f.name}</td>
                      <td className="px-4 py-2 text-right">{f.amount}</td>
                      <td className="px-4 py-2 text-right">{f.dv}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {product.warning && (
              <p className="mt-4 rounded-xl bg-blood/10 p-4 text-sm text-ink">
                <strong className="font-bold text-blood">Heads up: </strong>
                {product.warning}
              </p>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="container-x mt-24">
          <div className="chip bg-ink text-lime">Goes well with</div>
          <h2 className="mt-3 font-display text-3xl font-black tracking-tightest">
            Pairs well with {product.title}
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.handle} product={p} />
            ))}
          </div>
          <div className="mt-6 text-sm">
            <Link href="/shop" className="font-bold hover:text-blood">
              See the full stack →
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
