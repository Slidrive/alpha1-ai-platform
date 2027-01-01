import Link from "next/link";
import { SWITCH_OFF, fullName, getProduct, money, type Product } from "@/lib/products";

const perDay = (p: Product) => `$${(p.price / p.serving!.count).toFixed(2)}`;
/** Price for the same amount of the active ingredient, so a stronger or weaker pill can't hide the real cost. */
const perSame = (p: Product, amount: number) => `$${((p.price / (p.serving!.count * p.serving!.amount)) * amount).toFixed(2)}`;

/** Puts our product beside the brands it can replace. Shows who costs less either way. */
export default function Compare({ product, list }: { product: Product; list: Product[] }) {
  const ours = product.brand ? (product.match ? getProduct(product.match, list) : undefined) : product;
  const brands = product.brand ? [product] : list.filter((p) => p.match === product.handle);
  if (!ours || !brands.length) return null;
  const all = [ours, ...brands];
  const numbers = all.every((p) => p.serving) ? Math.min(...all.map((p) => p.serving!.amount)) : null;
  const rows: [string, (p: Product) => string][] = [
    ["Price", (p) => money(p.price)],
    ["What's in it", (p) => p.contains ?? "Full panel posted before it goes on sale"],
    ...(numbers ? [
      ["A day's serving", (p: Product) => `${p.serving!.amount.toLocaleString("en-US")} ${p.serving!.unit}`],
      ["Days in the bottle", (p: Product) => String(p.serving!.count)],
      ["Cost a day", perDay],
      [`Cost for ${numbers.toLocaleString("en-US")} ${ours.serving!.unit} of ${ours.serving!.active}`, (p: Product) => perSame(p, numbers)],
    ] as [string, (p: Product) => string][] : []),
  ];
  return (
    <section className="container-x pt-20">
      <h2 className="font-display text-3xl font-bold">Side by side</h2>
      <p className="mt-2 max-w-2xl text-steel">Buy the brand you know and put one {ours.title} in the same cart. We take {money(Math.round(ours.price * SWITCH_OFF * 100) / 100)} off ours so you can compare them. Take one or the other, never both on the same day.</p>
      <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Comparison table">
        <table className="w-full min-w-[460px] text-left">
          <thead><tr className="border-b border-white/25 align-bottom"><td />{all.map((p) => <th key={p.handle} scope="col" className="p-3 font-display text-xl text-white">{p === product ? fullName(p) : <Link className="link" href={`/product/${p.handle}`}>{fullName(p)}</Link>}</th>)}</tr></thead>
          <tbody>{rows.map(([label, f]) => <tr key={label} className="border-b border-white/15 align-top"><th scope="row" className="w-28 py-3 pr-2 sm:w-40 text-steel">{label}</th>{all.map((p) => <td key={p.handle} className="p-3">{f(p)}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}
