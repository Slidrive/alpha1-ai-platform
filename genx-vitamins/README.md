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

## Phase 1 status (this commit)

**Done:**
- Next.js 15 storefront with App Router, TypeScript, Tailwind
- 6 pages: home, shop, product detail (12 products), cart, about, contact
- 12 Gen X-focused products with real dosing, stacks, supplement facts
- Cart with localStorage persistence + subscription toggle
- CSS-animated **AdReel** component — the short "video ads" embedded on every page (no video files, no hosting cost, no DMCA risk, auto-playing loops with grid/scanline/pulsing halo/marquee)
- Brand system (ink/bone/lime/blood palette, Space Grotesk + Inter)
- Responsive, accessible, respects `prefers-reduced-motion`

**Next phases:** see STACK.md for the full 2-year roadmap.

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

Plus Square 2.6% + 10¢ per sale — no platform tax, no 2% penalty.

**Shopify equivalent:** ~$500-1,000/mo loaded (plan + Payments + apps).
**Monthly savings at 500 orders:** ~$1,800+.

## Brand voice guide

- Direct. No wellness jargon.
- Skeptical. Gen X grew up being lied to.
- Specific. "27g protein" not "amazing nutrition."
- Self-aware. Knows it's an ad and doesn't pretend otherwise.
- No pastel pink. No "your journey." No emojis.

## Next commands that land features

| You say | I do |
|---|---|
| "Stand up Medusa backend" | Install Medusa in `backend/`, wire the 12 products, configure Postgres |
| "Wire Square checkout" | Replace the cart alert with real Square Web Payments SDK + order creation |
| "Build subscriptions" | Native 30-day subscription with Square Card-on-File |
| "Deploy it" | Cloudflare Pages for storefront, Railway for Medusa, custom domain cutover |
| "Write the escape story" | First 3 posts of the "Escape from Shopify" content series — audience bait |
