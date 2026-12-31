# Gen X Vitamins — Own-It Stack

A full e-commerce storefront for **Gen X Vitamins** built on an own-it stack — no Shopify, no platform tax per sale, no app subscriptions for basic features.

## What's here

```
genx-vitamins/
├── storefront/     Next.js 15 storefront (production-ready, builds + runs)
├── backend/        Medusa.js commerce engine (Phase 2 — scaffold stub)
├── automations/    n8n workflows (Phase 2 — abandoned cart, order emails, etc.)
└── content/        "Escape from Shopify" content series — audience fuel
```

## Status

**Working:** home, shop with category filter, 10 product pages, cart, about, contact. New branding: blue-to-lime X,
silver edges, G badge, black carbon. The logo animation plays once on the home page.

**Checkout:** built, off by default. With nothing set, the cart says "Checkout opens soon".
- Practice orders: set `CHECKOUT_TEST_MODE=1`. No card, no charge, nothing ships.
- Real payments: Stripe's hosted page. Set `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and `NEXT_PUBLIC_SITE_URL`.
  Checked against a stand-in for Stripe only. Place a Stripe test-mode order on the real site before using live keys.
- Orders are saved as files in `ORDERS_DIR`. The host needs a disk that survives restarts (a VPS works, Cloudflare Pages does not).

**Not built yet:** sending orders to the supplier, monthly billing, order emails, refunds from the site (use the Stripe dashboard).
Live checkout refuses monthly items, and any supplement until `factsPosted: true` is set in `lib/products.ts`.

**Before selling:** real shipping price (`SHIPPING_FLAT` is a placeholder), sales tax, returns and privacy pages, real product photos, the manufacturer's Supplement Facts panel on each supplement page, and
`NEXT_PUBLIC_CONTACT_EMAIL` set in the host's settings (the contact form stays hidden until then).

- Products and prices: `storefront/lib/products.ts`
- Logo and product art: `storefront/components/Brand.tsx`, `ProductArt.tsx`
- Do not add reviews, ratings, lab-test or guarantee claims unless they are real and on file.

## Run it locally

```bash
cd genx-vitamins/storefront
npm install
npm run dev
# → http://localhost:3000
```

Build check:

```bash
npm run build
```

## Monthly cost at launch

| Line | $/mo |
|---|---|
| Cloudflare Pages (storefront hosting) | $0 |
| Supabase Postgres (free tier) | $0 |
| Cloudflare R2 (images) | $0-3 |
| Medusa on Railway | $15 |
| n8n on Hetzner VPS | $5 |
| Resend (email, free tier) | $0-20 |
| **Total fixed** | **~$25-45** |

Plus card fees of 2.9% + 30¢ per online sale (Stripe).

**Shopify equivalent:** ~$500-1,000/mo loaded (plan + Payments + apps).
**Monthly savings at 500 orders:** ~$1,800+.

## Brand voice guide

- Direct. No wellness jargon.
- Skeptical. Gen X grew up being lied to.
- Specific. "27g protein" not "amazing nutrition."
- For anybody. Never set an age range in copy ("over 40", "45+").
- Self-aware. Knows it's an ad and doesn't pretend otherwise.
- No pastel pink. No "your journey." No emojis.

## Next commands that land features

| You say | I do |
|---|---|
| "Stand up Medusa backend" | Install Medusa in `backend/`, wire the 12 products, configure Postgres |
| "Connect the supplier" | Send each paid order to Supliful through its API |
| "Build subscriptions" | 30-day billing through Stripe, with self-serve cancel |
| "Deploy it" | Cloudflare Pages for storefront, Railway for Medusa, custom domain cutover |
| "Write the escape story" | First 3 posts of the "Escape from Shopify" content series — audience bait |
