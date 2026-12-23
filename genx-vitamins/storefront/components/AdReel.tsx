import type { Product } from "@/lib/products";
import Link from "next/link";

type AdReelProps = {
  variant?: "hero" | "product" | "category";
  product?: Product;
  eyebrow?: string;
  headline?: string;
  subhead?: string;
  cta?: { label: string; href: string };
  ctaAlt?: { label: string; href: string };
  accentHex?: string;
  bottleHue?: string;
  marquee?: string[];
  copyFrames?: string[];
};

function Bottle({ accent, hue }: { accent: string; hue: string }) {
  return (
    <svg
      viewBox="0 0 200 320"
      className="reel-bottle h-[70%] w-auto max-h-[420px]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bodyGrad" x1="0" x2="1">
          <stop offset="0%" stopColor={hue} stopOpacity="0.95" />
          <stop offset="50%" stopColor={hue} />
          <stop offset="100%" stopColor="#000" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="capGrad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={accent} />
          <stop offset="100%" stopColor={accent} stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id="shine" x1="0" x2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="50%" stopColor="#fff" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* cap */}
      <rect x="62" y="18" width="76" height="40" rx="6" fill="url(#capGrad)" />
      <rect x="62" y="18" width="76" height="8" rx="4" fill="#000" opacity="0.2" />
      <rect x="66" y="30" width="68" height="2" fill="#000" opacity="0.15" />
      <rect x="66" y="36" width="68" height="2" fill="#000" opacity="0.15" />
      <rect x="66" y="42" width="68" height="2" fill="#000" opacity="0.15" />

      {/* neck */}
      <rect x="70" y="58" width="60" height="18" fill={hue} />
      <rect x="70" y="58" width="60" height="4" fill="#000" opacity="0.25" />

      {/* body */}
      <rect x="40" y="76" width="120" height="228" rx="16" fill="url(#bodyGrad)" />

      {/* label strip */}
      <rect x="40" y="130" width="120" height="118" fill={accent} />
      <rect x="40" y="130" width="120" height="6" fill="#000" opacity="0.15" />
      <rect x="40" y="242" width="120" height="6" fill="#000" opacity="0.15" />

      {/* label text */}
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
        y="178"
        textAnchor="middle"
        fontFamily="Space Grotesk, Inter, sans-serif"
        fontWeight="800"
        fontSize="20"
        fill="#0E0E10"
      >
        VITAMINS
      </text>
      <line x1="60" y1="190" x2="140" y2="190" stroke="#0E0E10" strokeWidth="1.5" />
      <text
        x="100"
        y="210"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontWeight="600"
        fontSize="9"
        fill="#0E0E10"
        letterSpacing="3"
      >
        CLINICAL DOSE
      </text>
      <text
        x="100"
        y="226"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontWeight="800"
        fontSize="13"
        fill="#0E0E10"
      >
        THIRD-PARTY TESTED
      </text>

      {/* bottom strip / supplement facts */}
      <rect x="40" y="258" width="120" height="46" fill={hue} />
      <text
        x="100"
        y="278"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontWeight="700"
        fontSize="8"
        fill="#FAFAF8"
        letterSpacing="2"
      >
        60 CAPSULES
      </text>
      <text
        x="100"
        y="294"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontWeight="600"
        fontSize="7"
        fill="#FAFAF8"
        opacity="0.7"
        letterSpacing="2"
      >
        DIETARY SUPPLEMENT
      </text>

      {/* shine */}
      <rect x="40" y="76" width="22" height="228" rx="6" fill="url(#shine)" />
    </svg>
  );
}

export default function AdReel({
  variant = "hero",
  product,
  eyebrow,
  headline,
  subhead,
  cta,
  ctaAlt,
  accentHex,
  bottleHue,
  marquee,
  copyFrames,
}: AdReelProps) {
  const accent = accentHex ?? product?.accentHex ?? "#C6FF3D";
  const hue = bottleHue ?? product?.bottleHue ?? "#1a1a1e";
  const frames = copyFrames ?? [
    headline ?? "Built for adults who read labels.",
    subhead ?? "Clinical doses. No proprietary blends. No BS.",
  ];
  const marqueeItems =
    marquee ?? [
      "Third-party tested",
      "Clinical doses",
      "No proprietary blends",
      "Made in USA",
      "Free shipping over $60",
      "Subscribe & save 20%",
      "No auto-renew traps",
    ];

  const height =
    variant === "hero"
      ? "min-h-[560px] md:min-h-[640px]"
      : variant === "product"
        ? "min-h-[420px]"
        : "min-h-[360px]";

  return (
    <section
      className={`reel reel-grid relative ${height} overflow-hidden rounded-3xl bg-ink text-bone`}
    >
      {/* radial glow + grid are in ::after via reel class */}

      {/* scanning laser */}
      <div className="reel-scanline" />

      {/* corner HUD — makes it feel like an ad reel */}
      <div className="absolute left-5 top-5 z-10 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-lime">
        <span className="h-2 w-2 animate-pulse rounded-full bg-blood" />
        REC · 0:00 / 0:15
      </div>
      <div className="absolute right-5 top-5 z-10 text-[10px] font-bold uppercase tracking-widest text-lime/70">
        GEN X · AD · {new Date().getFullYear()}
      </div>

      {/* content */}
      <div className="relative z-10 grid h-full grid-cols-1 items-center gap-6 px-6 py-16 md:grid-cols-2 md:px-14">
        <div className="flex flex-col gap-5">
          {eyebrow && (
            <span
              className="chip w-fit"
              style={{ background: accent, color: "#0E0E10" }}
            >
              {eyebrow}
            </span>
          )}
          <div className="relative min-h-[6.5rem]">
            {frames.slice(0, 2).map((frame, i) => (
              <h2
                key={i}
                className={`reel-copy ${
                  i === 1 ? "reel-copy--delay-1" : ""
                } absolute inset-0 font-display text-4xl font-black leading-[1.05] tracking-tightest md:text-6xl`}
                style={{ color: i === 0 ? "#FAFAF8" : accent }}
              >
                {frame}
              </h2>
            ))}
          </div>
          {subhead && (
            <p className="max-w-md text-base text-mist md:text-lg">{subhead}</p>
          )}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {cta && (
              <Link href={cta.href} className="btn btn-accent">
                {cta.label} →
              </Link>
            )}
            {ctaAlt && (
              <Link
                href={ctaAlt.href}
                className="btn border border-bone/40 text-bone hover:bg-bone hover:text-ink"
              >
                {ctaAlt.label}
              </Link>
            )}
          </div>
        </div>

        <div className="relative flex h-full items-center justify-center">
          {/* pulsing halo behind bottle */}
          <div
            className="reel-pulse absolute h-72 w-72 rounded-full opacity-40 blur-3xl md:h-96 md:w-96"
            style={{ background: accent }}
          />
          <Bottle accent={accent} hue={hue} />
        </div>
      </div>

      {/* bottom marquee */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex overflow-hidden border-t border-bone/10 bg-ink/60 py-2 backdrop-blur">
        <div className="reel-marquee-track flex whitespace-nowrap">
          {[...marqueeItems, ...marqueeItems].map((item, i) => (
            <span
              key={i}
              className="mx-6 text-xs font-bold uppercase tracking-widest text-mist"
            >
              {item} &nbsp;•&nbsp;
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
