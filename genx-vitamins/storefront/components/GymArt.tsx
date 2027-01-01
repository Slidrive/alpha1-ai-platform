import { XShape } from "./Brand";

/** A loaded dumbbell in the label's colors. Uses the gradients from BrandDefs. */
export function Dumbbell({ className }: { className?: string }) {
  const plate = (x: number, h: number, w = 34) => (
    <g key={x}>
      <rect x={x} y={200 - h / 2} width={w} height={h} rx="9" fill="url(#gx-body)" />
      <rect x={x} y={200 - h / 2} width={w} height="12" rx="6" fill="url(#gx-cap)" />
      <rect x={x} y={200 + h / 2 - 12} width={w} height="12" rx="6" fill="url(#gx-cap)" />
    </g>
  );
  return (
    <svg viewBox="0 0 560 400" className={className} aria-hidden="true">
      <rect x="40" y="186" width="480" height="28" rx="6" fill="url(#gx-silver-h)" />
      <g stroke="#0b1014" strokeOpacity=".55">{Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${212 + i * 6.4} 187l4 26`} />)}</g>
      {plate(70, 150, 28)}{plate(102, 216)}{plate(140, 270, 42)}
      {plate(462, 150, 28)}{plate(424, 216)}{plate(378, 270, 42)}
      <g transform="translate(280,200) scale(.2)"><XShape /></g>
    </svg>
  );
}

export type ClassKind = "core" | "strength" | "cardio" | "mobility" | "chair" | "full";

/** One piece of equipment per class type. */
export function ClassArt({ kind, className }: { kind: ClassKind; className?: string }) {
  const s = { fill: "none", stroke: "url(#gx-cap)", strokeWidth: 9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
      <path d="M14 108h132" stroke="#33414d" strokeWidth="3" />
      {kind === "core" && <><circle cx="96" cy="62" r="40" fill="url(#gx-cap)" /><path d="M64 46a40 40 0 0 1 30-22" stroke="#fff" strokeOpacity=".5" strokeWidth="5" fill="none" strokeLinecap="round" /><rect x="14" y="99" width="84" height="8" rx="4" fill="#b2e010" /></>}
      {kind === "strength" && <><rect x="38" y="72" width="84" height="10" fill="url(#gx-silver-h)" /><rect x="22" y="50" width="20" height="54" rx="5" fill="url(#gx-cap)" /><rect x="118" y="50" width="20" height="54" rx="5" fill="url(#gx-cap)" /><rect x="12" y="62" width="10" height="30" rx="4" fill="#b2e010" /><rect x="138" y="62" width="10" height="30" rx="4" fill="#b2e010" /></>}
      {kind === "cardio" && <><path {...s} strokeWidth="5" d="M40 84C10 20 150 20 120 84" /><path d="M40 78v26M120 78v26" stroke="#b2e010" strokeWidth="11" strokeLinecap="round" /></>}
      {kind === "mobility" && <><rect x="28" y="66" width="104" height="38" rx="19" fill="url(#gx-cap)" /><circle cx="114" cy="85" r="12" fill="#0a0f13" /><path d="M46 76h46M46 85h46M46 94h46" stroke="#b2e010" strokeWidth="4" strokeLinecap="round" /></>}
      {kind === "chair" && <><path {...s} d="M54 20v84M54 64h54v40" /><path d="M54 64h54" stroke="#b2e010" strokeWidth="11" strokeLinecap="round" /></>}
      {kind === "full" && <g transform="translate(80,58) scale(.155)"><XShape badge={false} /></g>}
    </svg>
  );
}
