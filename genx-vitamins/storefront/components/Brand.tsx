/** The new Gen X Vitamins mark, as vector art. Geometry matches the logo animation. */
const X =
  "-300,-290 -135,-290 0,-105 135,-290 300,-290 88,0 310,290 145,290 0,101 -145,290 -310,290 -88,0";
const X_IN =
  "-255.4,-267 -146.7,-267 0,-66 146.7,-267 255.4,-267 59.4,0 263.7,267 156.6,267 0,63.2 -156.6,267 -263.7,267 -59.4,0";

/** Shared gradients. Rendered once in the layout so every mark can point at them. */
export function BrandDefs() {
  const stops: [number, string][] = [
    [0, "#0a9fe6"], [0.11, "#14b8e4"], [0.25, "#45d18c"], [0.36, "#b2e010"],
    [0.64, "#b2e010"], [0.77, "#45d18c"], [0.89, "#14b8e4"], [1, "#0a9fe6"],
  ];
  const silver: [number, string][] = [
    [0, "#f4f6f8"], [0.14, "#a9afb6"], [0.26, "#eef1f3"], [0.42, "#8b9299"],
    [0.55, "#e3e7ea"], [0.7, "#9aa1a8"], [0.85, "#f2f4f6"], [1, "#a3aab1"],
  ];
  const s = (list: [number, string][]) =>
    list.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />);
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="gx-fill" gradientUnits="userSpaceOnUse" x1="0" y1="-280" x2="0" y2="280">{s(stops)}</linearGradient>
        <linearGradient id="gx-silver" gradientUnits="userSpaceOnUse" x1="-300" y1="-290" x2="300" y2="290">{s(silver)}</linearGradient>
        <linearGradient id="gx-silver-h" x1="0" x2="1" y1="0" y2="0">{s(silver)}</linearGradient>
        <linearGradient id="gx-g" x1="0" x2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#8d949b" /></linearGradient>
        <linearGradient id="gx-body" x1="0" x2="1">
          <stop offset="0" stopColor="#05080b" /><stop offset=".16" stopColor="#38434d" /><stop offset=".3" stopColor="#12181e" />
          <stop offset=".74" stopColor="#0a0f13" /><stop offset=".92" stopColor="#2c363f" /><stop offset="1" stopColor="#05080b" />
        </linearGradient>
        <linearGradient id="gx-cap" x1="0" x2="1">
          <stop offset="0" stopColor="#065c86" /><stop offset=".2" stopColor="#3cc4f5" /><stop offset=".6" stopColor="#0a9fe6" /><stop offset="1" stopColor="#054a6d" />
        </linearGradient>
        <linearGradient id="gx-shade" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".65" /><stop offset=".18" stopColor="#fff" stopOpacity=".1" /><stop offset=".34" stopColor="#000" stopOpacity="0" />
          <stop offset=".78" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".65" />
        </linearGradient>
        <linearGradient id="gx-cloth" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#2b343c" /><stop offset=".5" stopColor="#171d23" /><stop offset="1" stopColor="#0c1115" /></linearGradient>
        <pattern id="gx-carbon" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="8" height="8" fill="#0d1317" /><rect width="8" height="3" fill="#182028" /></pattern>
      </defs>
    </svg>
  );
}

/** X + G badge, drawn around 0,0 in a 620 x 580 space. */
export function XShape({ badge = true }: { badge?: boolean }) {
  return (
    <>
      <polygon points={X} fill="url(#gx-silver)" />
      <polygon points={X_IN} fill="url(#gx-fill)" stroke="#0b2b38" strokeWidth="5" />
      {badge && (
        <g transform="translate(0,-118)">
          <circle r="68" fill="#d3d8dc" />
          <circle r="62" fill="#0a0f13" stroke="#49dff5" strokeWidth="2" />
          <polygon points="-42.8,-31.6 43.2,-31.6 36.6,-6.4 11,-6.4 12.4,-12.8 -25.5,-12.8" fill="url(#gx-g)" />
          <polygon points="-27,-7.1 -1.6,-7.1 -5.9,11.7 5.9,11.7 7.1,6.1 1.3,6.1 2.8,-1.3 35.9,-1.3 25.5,37.1 -.7,37.1 .8,30.1 -30.6,30.1 -35.9,23.4" fill="#16b9e6" />
        </g>
      )}
    </>
  );
}

export function XMark({ className }: { className?: string }) {
  return (
    <svg viewBox="-316 -296 632 592" className={className} aria-hidden="true">
      <XShape />
    </svg>
  );
}

export function Wordmark({ className = "", word = "VITAMINS" }: { className?: string; word?: "VITAMINS" | "FITNESS" | "" }) {
  return (
    <span className={`wordmark ${className}`}>
      <span className="wordmark-cy">GEN&nbsp;X</span>{word && <> <span className="wordmark-ag">{word}</span></>}
    </span>
  );
}
