"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { readCart } from "@/lib/cart";
import { Wordmark, XMark } from "./Brand";

const LINKS = [
  { label: "Vitamins", href: "/vitamins" },
  { label: "Shop", href: "/shop" },
  { label: "Monthly plan", href: "/program" },
  { label: "Fitness", href: "/fitness" },
  { label: "Track order", href: "/track" },
  { label: "About", href: "/about" },
];

export default function Nav() {
  const path = usePathname();
  const word = path === "/" ? "" : path.startsWith("/fitness") ? "FITNESS" : "VITAMINS";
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
    <header className="sticky top-0 z-40 bg-ink/95 backdrop-blur">
      <div className="container-x flex h-[72px] items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Gen X front page" onClick={() => setOpen(false)}>
          <XMark className="h-10 w-auto" />
          <Wordmark word={word} className="text-xl sm:text-2xl" />
        </Link>
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.label} href={l.href} aria-current={path === l.href ? "page" : undefined} className="font-semibold text-silver hover:text-lime aria-[current]:text-lime">{l.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/cart" className="btn btn-line !px-4 !py-2" aria-label={`Cart, ${count} items`}>
            Cart {count > 0 && <span className="rounded bg-lime px-1.5 text-sm font-bold text-ink">{count}</span>}
          </Link>
          <button type="button" className="grid h-11 w-11 place-items-center lg:hidden" onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
            <svg viewBox="0 0 24 24" className="h-7 w-7" stroke="currentColor" strokeWidth="2.5">
              {open ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
            </svg>
          </button>
        </div>
      </div>
      <div className="edge" />
      {open && (
        <nav className="container-x flex flex-col pb-4 pt-2 lg:hidden" aria-label="Mobile">
          {LINKS.map((l) => (
            <Link key={l.label} href={l.href} onClick={() => setOpen(false)} className="py-3 text-lg font-semibold">{l.label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}
