"use client";

import { useState } from "react";
import { addToCart } from "@/lib/cart";
import type { Product } from "@/lib/products";

export default function AddToCart({ product }: { product: Product }) {
  const [subscription, setSubscription] = useState(true);
  const [added, setAdded] = useState(false);

  const price = subscription ? product.subscriptionPrice : product.price;
  const savings = product.price - product.subscriptionPrice;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setSubscription(true)}
          className={`rounded-2xl border p-4 text-left transition ${
            subscription
              ? "border-ink bg-ink text-bone"
              : "border-mist bg-white hover:border-ink"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest">
              Subscribe
            </span>
            <span
              className={`chip ${
                subscription ? "bg-lime text-ink" : "bg-lime/20 text-ink"
              }`}
            >
              Save ${savings}
            </span>
          </div>
          <div className="mt-2 font-display text-2xl font-black">
            ${product.subscriptionPrice}
          </div>
          <div className="mt-1 text-xs opacity-70">
            Every 30 days. Cancel anytime. Really.
          </div>
        </button>
        <button
          type="button"
          onClick={() => setSubscription(false)}
          className={`rounded-2xl border p-4 text-left transition ${
            !subscription
              ? "border-ink bg-ink text-bone"
              : "border-mist bg-white hover:border-ink"
          }`}
        >
          <div className="text-xs font-bold uppercase tracking-widest">
            One-time
          </div>
          <div className="mt-2 font-display text-2xl font-black">
            ${product.price}
          </div>
          <div className="mt-1 text-xs opacity-70">Buy it once. No commitment.</div>
        </button>
      </div>

      <button
        type="button"
        onClick={() => {
          addToCart(product.handle, subscription);
          setAdded(true);
          setTimeout(() => setAdded(false), 1600);
        }}
        className="btn btn-primary w-full py-4 text-base"
      >
        {added ? "Added to cart ✓" : `Add to cart — $${price}`}
      </button>

      <ul className="grid grid-cols-2 gap-2 text-xs text-ash">
        <li>✓ Free shipping over $60</li>
        <li>✓ 90-day guarantee</li>
        <li>✓ Third-party tested</li>
        <li>✓ Cancel sub in 1 click</li>
      </ul>
    </div>
  );
}
