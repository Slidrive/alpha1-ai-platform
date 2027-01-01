"use client";

import Link from "next/link";
import { useState } from "react";
import { addToCart } from "@/lib/cart";
import { FREE_SHIPPING_AT, canSubscribe, money, subscriptionPrice, type Product } from "@/lib/products";

export default function AddToCart({ product }: { product: Product }) {
  const subs = canSubscribe(product);
  const [subscription, setSubscription] = useState(false);
  const [size, setSize] = useState<string>();
  const [status, setStatus] = useState<"idle" | "added" | "size" | "blocked">("idle");
  const price = subscription ? subscriptionPrice(product) : product.price;

  const add = () => {
    if (product.sizes && !size) return setStatus("size");
    setStatus(addToCart({ handle: product.handle, size, subscription }) ? "added" : "blocked");
  };

  return (
    <div className="flex flex-col gap-5">
      {product.caution && <p className="border-l-4 border-amber pl-4"><b className="text-amber">Read this first.</b> {product.caution}</p>}
      {subs && (
        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="sr-only">How often</legend>
          {[
            { sub: false, h: "One time", p: product.price, d: "Buy it once. No commitment." },
            { sub: true, h: "Monthly, save 20%", p: subscriptionPrice(product), d: "Every 30 days. Cancel anytime." },
          ].map((o) => (
            <label key={o.h} className={`option ${subscription === o.sub ? "option-on" : ""}`}>
              <input type="radio" name="plan" className="sr-only" checked={subscription === o.sub}
                onChange={() => { setSubscription(o.sub); setStatus("idle"); }} />
              <span className="text-sm font-semibold">{o.h}</span>
              <span className="font-display text-2xl font-bold">{money(o.p)}</span>
              <span className="text-sm text-steel">{o.d}</span>
            </label>
          ))}
        </fieldset>
      )}
      {product.sizes && (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Size</legend>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <label key={s} className={`option min-w-[3.5rem] items-center !py-2.5 ${size === s ? "option-on" : ""}`}>
                <input type="radio" name="size" className="sr-only" checked={size === s}
                  onChange={() => { setSize(s); setStatus("idle"); }} />
                <span className="font-bold">{s}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <button type="button" onClick={add} className="btn btn-lime w-full text-lg">
        Add to cart, {money(price)}
      </button>
      <p role="status" className="min-h-[1.5rem] text-sm">
        {status === "added" && <>Added. <Link href="/cart" className="link">View cart</Link></>}
        {status === "size" && <span className="text-amber">Pick a size first.</span>}
        {status === "blocked" && <span className="text-amber">Your browser is blocking saved carts. Turn off private browsing and try again.</span>}
        {status === "idle" && <span className="text-steel">Free shipping on orders of {money(FREE_SHIPPING_AT)} or more.</span>}
      </p>
    </div>
  );
}
