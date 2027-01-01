import type { Product } from "@/lib/products";
import { XShape } from "./Brand";

const face = { fontFamily: "Saira, sans-serif", fontWeight: 700, textAnchor: "middle" as const };

/** Wrap label in the style of the new bottle: carbon ground, silver-edged X, name bar. */
function Label({ x, y, w, h, name }: { x: number; y: number; w: number; h: number; name: string }) {
  const cx = x + w / 2;
  const k = (h / 580) * 0.98;
  const kx = (w / 620) * 0.99;
  const size = Math.min(15, (w * 1.42) / name.length);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="url(#gx-carbon)" />
      <g transform={`translate(${cx},${y + h / 2}) scale(${kx},${k})`}><XShape badge={false} /></g>
      <g transform={`translate(${cx},${y + h / 2 - 2}) scale(${k})`}>
        <clipPath id={`b${w}${h}`}><circle cy="-118" r="69" /></clipPath>
        <g clipPath={`url(#b${w}${h})`}><XShape /></g>
      </g>
      <rect x={x} y={y + h * 0.47} width={w} height={h * 0.145} fill="#0b1014" opacity=".93" />
      <text x={cx} y={y + h * 0.575} fontSize={w * 0.128} {...face} transform={`translate(${(y + h * 0.575) * 0.2},0) skewX(-11)`} textLength={w * 0.92} lengthAdjust="spacingAndGlyphs">
        <tspan fill="#27c1ef">GEN X </tspan><tspan fill="#eef1f3">VITAMINS</tspan>
      </text>
      <rect x={x} y={y + h * 0.72} width={w} height={h * 0.12} fill="url(#gx-silver-h)" />
      <text x={cx} y={y + h * 0.78 + size * 0.36} fontSize={size} fill="#0b1014" {...face}>{name}</text>
      <rect x={x} y={y} width={w} height="3" fill="url(#gx-silver-h)" />
      <rect x={x} y={y + h - 3} width={w} height="3" fill="url(#gx-silver-h)" />
      <rect x={x} y={y} width={w} height={h} fill="url(#gx-shade)" />
    </g>
  );
}

const Ribs = ({ x, y, w, h, n }: { x: number; y: number; w: number; h: number; n: number }) => (
  <g stroke="#053b57" strokeOpacity=".5">
    {Array.from({ length: n }, (_, i) => {
      const px = x + (w * (i + 0.5)) / n;
      return <line key={i} x1={px} x2={px} y1={y} y2={y + h} />;
    })}
  </g>
);

const Mark = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}><XShape /></g>
);

function Shape({ p }: { p: Product }) {
  switch (p.art) {
    case "bottle":
      return (
        <>
          <path d="M112 78h76v14c0 10 36 14 36 40v188c0 14-8 20-22 20H98c-14 0-22-6-22-20V132c0-26 36-30 36-40z" fill="url(#gx-body)" />
          <rect x="102" y="36" width="96" height="46" rx="7" fill="url(#gx-cap)" /><Ribs x={104} y={44} w={92} h={34} n={22} />
          <Label x={76} y={142} w={148} h={172} name={p.label} />
        </>
      );
    case "plain": {
      const words = p.label.split(" ");
      const lines = words.reduce<string[]>((a, w) => (a.length && (a.at(-1) + " " + w).length <= 13 ? [...a.slice(0, -1), `${a.at(-1)} ${w}`] : [...a, w]), []);
      return (
        <>
          <path d="M112 78h76v14c0 10 36 14 36 40v188c0 14-8 20-22 20H98c-14 0-22-6-22-20V132c0-26 36-30 36-40z" fill="#c9d0d6" />
          <rect x="102" y="36" width="96" height="46" rx="7" fill="#8b959d" /><Ribs x={104} y={44} w={92} h={34} n={22} />
          <rect x="76" y="142" width="148" height="172" fill="#f4f6f8" />
          <text x="150" y="176" fontSize="15" fill="#4b565f" {...face}>{p.brand}</text>
          {lines.slice(0, 4).map((l, i) => <text key={i} x="150" y={212 + i * 25} fontSize="19" fill="#0b1014" {...face}>{l}</text>)}
          <rect x="76" y="142" width="148" height="172" fill="url(#gx-shade)" opacity=".45" />
        </>
      );
    }
    case "tub":
      return (
        <>
          <rect x="54" y="92" width="192" height="248" rx="18" fill="url(#gx-body)" />
          <rect x="48" y="44" width="204" height="54" rx="9" fill="url(#gx-cap)" /><Ribs x={52} y={54} w={196} h={38} n={36} />
          <Label x={54} y={118} w={192} h={200} name={p.label} />
        </>
      );
    case "tee":
      return (
        <>
          <path d="M104 62c14 18 78 18 92 0l40 16 40 62-42 26-16-24v186H82V142l-16 24-42-26 40-62z" fill="url(#gx-cloth)" stroke="#3b4650" />
          <path d="M104 62c14 18 78 18 92 0" fill="none" stroke="#14b8e4" strokeWidth="3" />
          <Mark x={150} y={172} s={0.15} />
        </>
      );
    case "hoodie":
      return (
        <>
          <path d="M106 66c-10-34 98-34 88 0l40 18 36 150-34 10-18-70v158H82V174l-18 70-34-10L66 84z" fill="url(#gx-cloth)" stroke="#3b4650" />
          <path d="M106 66c6 40 82 40 88 0-10 16-78 16-88 0z" fill="#05080b" stroke="#14b8e4" strokeWidth="2" />
          <path d="M134 94v44M166 94v36" stroke="#cfd5da" strokeWidth="3" />
          <path d="M104 262l14-34h64l14 34v44h-92z" fill="none" stroke="#4a5661" strokeWidth="2" />
          <rect x="82" y="322" width="136" height="12" fill="#070b0e" />
          <Mark x={150} y={182} s={0.125} />
        </>
      );
    case "joggers":
      return (
        <>
          <path d="M94 44h112l18 196-14 98h-34l-22-196h-8l-22 196H90L76 240z" fill="url(#gx-cloth)" stroke="#3b4650" />
          <rect x="94" y="44" width="112" height="16" fill="#070b0e" stroke="#3b4650" />
          <path d="M140 60v32M160 60v26" stroke="#14b8e4" strokeWidth="3" />
          <path d="M89 324h35M176 324h35" stroke="#070b0e" strokeWidth="12" />
          <path d="M212 70l10 166-12 82" fill="none" stroke="#b2e010" strokeWidth="3" />
          <Mark x={112} y={120} s={0.058} />
        </>
      );
    case "flask":
      return (
        <>
          <path d="M124 24h52v12h-52z" fill="none" stroke="url(#gx-silver-h)" strokeWidth="7" />
          <rect x="112" y="40" width="76" height="40" rx="6" fill="url(#gx-cap)" /><Ribs x={114} y={46} w={72} h={30} n={16} />
          <path d="M112 84h76c4 16 20 20 20 40v200c0 10-6 16-16 16h-84c-10 0-16-6-16-16V124c0-20 16-24 20-40z" fill="url(#gx-body)" />
          <rect x="92" y="322" width="116" height="5" fill="url(#gx-silver-h)" />
          <Mark x={150} y={212} s={0.155} />
        </>
      );
    case "shaker":
      return (
        <>
          <rect x="128" y="34" width="44" height="26" rx="6" fill="url(#gx-cap)" />
          <path d="M76 62h148l-6 44H82z" fill="url(#gx-cap)" /><Ribs x={86} y={70} w={128} h={30} n={24} />
          <path d="M82 108h136l-18 232H100z" fill="url(#gx-body)" />
          {[0, 1, 2, 3].map((i) => <line key={i} x1="186" x2="202" y1={300 - i * 34} y2={300 - i * 34} stroke="#cfd5da" strokeOpacity=".6" strokeWidth="2" />)}
          <Mark x={142} y={214} s={0.145} />
        </>
      );
  }
}

export default function ProductArt({ product, className = "" }: { product: Product; className?: string }) {
  if (product.photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={product.photo} alt={`${product.title}, concept image`} width={536} height={1000}
        className={`object-contain drop-shadow-2xl ${className}`} />
    );
  }
  return (
    <svg viewBox="0 0 300 370" className={className} role="img" aria-label={`${product.title}, concept image`}>
      <ellipse cx="150" cy="346" rx="96" ry="10" fill="#000" opacity=".55" />
      <Shape p={product} />
    </svg>
  );
}
