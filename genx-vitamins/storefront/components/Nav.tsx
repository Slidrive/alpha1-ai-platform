"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { readCart } from "@/lib/cart";

export default function Nav() {
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sync = () => setCount(readCart().reduce((n, l) => n + l.quantity, 0));
    sync();
    window.addEventListener("genx-cart-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("genx-cart-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-mist bg-bone/90 backdrop-blur">
      <div className="container-x flex items-center justify-between py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-lime font-display font-bold">
            GX
          </span>
          <span className="font-display text-lg font-bold tracking-tightest">
            Gen&nbsp;X Vitamins
          </span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          <Link href="/shop" className="text-sm font-semibold hover:text-blood">
            Shop
          </Link>
          <Link href="/shop?category=Daily+Defense" className="text-sm font-semibold hover:text-blood">
            Daily Defense
          </Link>
          <Link href="/shop?category=Performance+Fuel" className="text-sm font-semibold hover:text-blood">
            Performance
          </Link>
          <Link href="/about" className="text-sm font-semibold hover:text-blood">
            About
          </Link>
          <Link href="/contact" className="text-sm font-semibold hover:text-blood">
            Contact
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href="/cart"
            className="relative inline-flex items-center gap-2 rounded-full border border-ink px-4 py-2 text-sm font-bold hover:bg-ink hover:text-bone"
          >
            Cart
            <span className="grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-lime px-1 text-xs font-black text-ink">
              {count}
            </span>
          </Link>
          <button
            type="button"
            className="md:hidden rounded-full border border-ink p-2"
            onClick={() => setOpen((o) => !o)}
            aria-label="Menu"
          >
            <span className="block h-0.5 w-5 bg-ink" />
            <span className="mt-1 block h-0.5 w-5 bg-ink" />
            <span className="mt-1 block h-0.5 w-5 bg-ink" />
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-mist bg-bone md:hidden">
          <div className="container-x flex flex-col gap-3 py-4 text-sm font-semibold">
            <Link href="/shop" onClick={() => setOpen(false)}>Shop</Link>
            <Link href="/about" onClick={() => setOpen(false)}>About</Link>
            <Link href="/contact" onClick={() => setOpen(false)}>Contact</Link>
          </div>
        </div>
      )}
    </header>
  );
}
