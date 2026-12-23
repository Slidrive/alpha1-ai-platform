import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-mist bg-ink text-bone">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-lime font-display font-bold text-ink">
              GX
            </span>
            <span className="font-display text-lg font-bold">Gen X Vitamins</span>
          </div>
          <p className="mt-4 max-w-xs text-sm text-mist">
            Clinical-dose supplements formulated for adults who read labels.
          </p>
        </div>
        <div>
          <div className="mb-3 text-xs font-bold uppercase tracking-widest text-lime">Shop</div>
          <ul className="space-y-2 text-sm text-mist">
            <li><Link href="/shop?category=Daily+Defense">Daily Defense</Link></li>
            <li><Link href="/shop?category=Performance+Fuel">Performance Fuel</Link></li>
            <li><Link href="/shop?category=Recovery">Recovery</Link></li>
            <li><Link href="/shop?category=Longevity">Longevity</Link></li>
          </ul>
        </div>
        <div>
          <div className="mb-3 text-xs font-bold uppercase tracking-widest text-lime">Company</div>
          <ul className="space-y-2 text-sm text-mist">
            <li><Link href="/about">About</Link></li>
            <li><Link href="/contact">Contact</Link></li>
            <li><a href="#">Ingredient Sourcing</a></li>
            <li><a href="#">Lab Results</a></li>
          </ul>
        </div>
        <div>
          <div className="mb-3 text-xs font-bold uppercase tracking-widest text-lime">
            Get the drop
          </div>
          <p className="mb-3 text-sm text-mist">
            New formulas, restocks, honest reviews. No spam.
          </p>
          <form className="flex gap-2">
            <input
              type="email"
              placeholder="you@email.com"
              className="min-w-0 flex-1 rounded-full bg-ash px-4 py-2 text-sm text-bone placeholder:text-mist/60 focus:outline-none focus:ring-2 focus:ring-lime"
            />
            <button type="submit" className="btn btn-accent text-sm">
              Join
            </button>
          </form>
        </div>
      </div>
      <div className="border-t border-ash py-6 text-center text-xs text-mist">
        &copy; {new Date().getFullYear()} Gen X Vitamins. Statements have not been evaluated by the FDA. This product
        is not intended to diagnose, treat, cure, or prevent any disease.
      </div>
    </footer>
  );
}
