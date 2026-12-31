import Link from "next/link";
import { CATEGORIES } from "@/lib/products";
import { Wordmark, XMark } from "./Brand";

export default function Footer() {
  return (
    <footer className="carbon mt-28">
      <div className="edge" />
      <div className="container-x grid gap-10 py-14 sm:grid-cols-[2fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3"><XMark className="h-12 w-auto" /><Wordmark className="text-2xl" /></div>
          <p className="mt-4 max-w-sm text-steel">Supplements, apparel and gear for people who read the label.</p>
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
            <li><Link className="hover:text-lime" href="/about">About</Link></li>
            <li><Link className="hover:text-lime" href="/contact">Contact</Link></li>
          </ul>
        </div>
      </div>
      <p className="container-x pb-10 text-sm text-steel">
        *These statements have not been evaluated by the Food and Drug Administration. These products are not
        intended to diagnose, treat, cure, or prevent any disease.
        <br />&copy; {new Date().getFullYear()} Gen X Vitamins, Sheridan, WY
      </p>
    </footer>
  );
}
