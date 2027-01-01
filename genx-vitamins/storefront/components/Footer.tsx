import Link from "next/link";
import { CATEGORIES } from "@/lib/products";
import { Wordmark, XMark } from "./Brand";

export default function Footer() {
  return (
    <footer className="carbon mt-28">
      <div className="edge" />
      <div className="container-x grid gap-10 py-14 grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="col-span-2 lg:col-span-1">
          <div className="flex items-center gap-3"><XMark className="h-12 w-auto" /><Wordmark word="" className="text-2xl" /></div>
          <p className="mt-4 max-w-sm text-steel">Natural health and fitness, all in one place.</p>
        </div>
        <div>
          <h2 className="font-display font-bold">Shop</h2>
          <ul className="mt-3 space-y-2 text-steel">
            {CATEGORIES.map((c) => (
              <li key={c}><Link className="hover:text-lime" href={`/shop?category=${encodeURIComponent(c)}`}>{c}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-display font-bold">Company</h2>
          <ul className="mt-3 space-y-2 text-steel">
            {[["Gen X Fitness", "/fitness"], ["Quality", "/quality"], ["About", "/about"], ["Contact", "/contact"], ["Track order", "/track"]].map(([t, h]) => <li key={h}><Link className="hover:text-lime" href={h}>{t}</Link></li>)}
          </ul>
        </div>
        <div>
          <h2 className="font-display font-bold">Policies</h2>
          <ul className="mt-3 space-y-2 text-steel">
            {["Shipping", "Returns", "Terms", "Privacy"].map((t) => <li key={t}><Link className="hover:text-lime" href={`/legal/${t.toLowerCase()}`}>{t}</Link></li>)}
          </ul>
        </div>
      </div>
      <p className="container-x pb-10 text-sm text-steel">
        *These statements have not been evaluated by the Food and Drug Administration. These products are not
        intended to diagnose, treat, cure, or prevent any disease.
        <br />&copy; {new Date().getFullYear()} Gen X Vitamins and Fitness, Sheridan, WY
      </p>
    </footer>
  );
}
