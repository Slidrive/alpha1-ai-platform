import Link from "next/link";
import AdReel from "@/components/AdReel";
import ProductCard from "@/components/ProductCard";
import { PRODUCTS, CATEGORIES, getProductsByCategory } from "@/lib/products";

export default function HomePage() {
  const featured = PRODUCTS.slice(0, 4);
  const performance = getProductsByCategory("Performance Fuel").slice(0, 3);

  return (
    <>
      {/* Hero ad reel */}
      <section className="container-x pt-6">
        <AdReel
          variant="hero"
          eyebrow="NEW · Gen X Stack 2026"
          copyFrames={[
            "Supplements that earn their keep.",
            "Clinical doses. Zero nonsense.",
          ]}
          subhead="Formulated for adults who read labels, know what a 'proprietary blend' really means, and would rather pay for grams than for packaging."
          cta={{ label: "Shop the stack", href: "/shop" }}
          ctaAlt={{ label: "Why Gen X?", href: "/about" }}
          accentHex="#C6FF3D"
          bottleHue="#1a1a1e"
        />
      </section>

      {/* Value props */}
      <section className="container-x mt-20 grid gap-6 md:grid-cols-4">
        {[
          { h: "Clinical doses", p: "If a study used 2,100mg of EPA, our bottle has 2,100mg. Not 300mg and a prayer." },
          { h: "No proprietary blends", p: "Every milligram listed on the label. Nothing hidden behind trademarked fluff." },
          { h: "Third-party tested", p: "Every batch. We post the COAs. Look them up." },
          { h: "Cancel in one click", p: "No chat bots. No 'call us Monday 9-5.' No retention gauntlet." },
        ].map((v) => (
          <div key={v.h} className="rounded-2xl border border-mist bg-white p-6">
            <div className="chip bg-lime text-ink">01</div>
            <h3 className="mt-3 font-display text-xl font-bold">{v.h}</h3>
            <p className="mt-2 text-sm text-ash">{v.p}</p>
          </div>
        ))}
      </section>

      {/* Featured products */}
      <section className="container-x mt-24">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <div className="chip bg-ink text-lime">Featured</div>
            <h2 className="mt-3 font-display text-4xl font-black tracking-tightest md:text-5xl">
              The four most people start with.
            </h2>
          </div>
          <Link href="/shop" className="hidden text-sm font-semibold hover:text-blood md:block">
            See all 12 →
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.handle} product={p} />
          ))}
        </div>
      </section>

      {/* Performance category ad reel */}
      <section className="container-x mt-24">
        <AdReel
          variant="category"
          eyebrow="Performance Fuel"
          copyFrames={[
            "Still training at 50?",
            "We're building the stack for it.",
          ]}
          subhead="Whey isolate that doesn't taste like dessert. Pre-workout that doesn't put you on the floor. Creatine that's just creatine."
          cta={{ label: "Shop Performance", href: "/shop?category=Performance+Fuel" }}
          accentHex="#FF4D1C"
          bottleHue="#2a1510"
          marquee={[
            "27g protein",
            "5g creatine monohydrate",
            "150mg caffeine (not 400)",
            "Grass-fed",
            "Monk-fruit sweetened",
            "Made in USA",
          ]}
        />
      </section>

      {/* Performance picks */}
      <section className="container-x mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {performance.map((p) => (
          <ProductCard key={p.handle} product={p} />
        ))}
      </section>

      {/* Categories grid */}
      <section className="container-x mt-24">
        <div className="chip bg-ink text-lime">Shop by goal</div>
        <h2 className="mt-3 font-display text-4xl font-black tracking-tightest md:text-5xl">
          Pick your lane.
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {CATEGORIES.map((c, i) => (
            <Link
              key={c}
              href={`/shop?category=${encodeURIComponent(c)}`}
              className="group relative overflow-hidden rounded-2xl border border-ink bg-ink p-6 text-bone transition hover:bg-ash"
            >
              <div className="chip bg-lime text-ink">0{i + 1}</div>
              <h3 className="mt-6 font-display text-2xl font-bold">{c}</h3>
              <p className="mt-2 text-sm text-mist/80">
                {c === "Daily Defense" && "Multivitamin, D3, probiotics, basics that compound."}
                {c === "Performance Fuel" && "Protein, creatine, pre-workout. For people who still show up."}
                {c === "Recovery" && "Magnesium, joint support, sleep. Earned recovery is still recovery."}
                {c === "Longevity" && "Omega-3, CoQ10, the quiet compounders."}
              </p>
              <div className="mt-6 text-sm font-bold">Explore →</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Testimonial-style reel */}
      <section className="container-x mt-24">
        <AdReel
          variant="product"
          eyebrow="Real customers · real labels"
          copyFrames={[
            '"Finally a brand that lists everything."',
            '"I cancelled Ritual and AG1. No regrets."',
          ]}
          subhead="Average review: 4.8★ from 2,400+ verified buyers. We don't pay for them and we don't filter the bad ones."
          cta={{ label: "Read reviews", href: "/shop" }}
          accentHex="#FACC15"
          bottleHue="#2a2410"
          marquee={[
            "4.8★ avg",
            "2,400+ verified reviews",
            "No paid reviews",
            "No filtered reviews",
            "90-day guarantee",
          ]}
        />
      </section>
    </>
  );
}
