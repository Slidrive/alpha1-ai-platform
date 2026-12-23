# The Own-It Stack — Architecture

> "Own the three things no platform can rent to you: your audience, your payment relationship, and your software layer."

## Layers

```
┌─────────────────────────────────────────────────────────────┐
│  STOREFRONT  —  Next.js 15 on Cloudflare Pages      $0-5/mo │
├─────────────────────────────────────────────────────────────┤
│  COMMERCE ENGINE  —  Medusa.js on Railway            $15/mo │
│  Products · Variants · Inventory · Orders · Discounts       │
│  Customers · Subscriptions (native, no ReCharge)            │
├─────────────────────────────────────────────────────────────┤
│  PAYMENTS  —  Square Web Payments SDK       2.6% + 10¢/sale │
├─────────────────────────────────────────────────────────────┤
│  DATABASE  —  Postgres on Supabase or Neon              $0  │
├─────────────────────────────────────────────────────────────┤
│  FILE / IMAGE CDN  —  Cloudflare R2                $0-5/mo  │
├─────────────────────────────────────────────────────────────┤
│  AUTOMATIONS  —  n8n self-hosted on Hetzner        $5/mo    │
│  Abandoned cart · Order emails · Review requests · etc.     │
├─────────────────────────────────────────────────────────────┤
│  EMAIL / SMS  —  Resend + Twilio                 pay-as-go  │
├─────────────────────────────────────────────────────────────┤
│  ANALYTICS  —  PostHog Cloud (free tier)                $0  │
├─────────────────────────────────────────────────────────────┤
│  SHIPPING  —  Shippo API                   per-label, no $$ │
└─────────────────────────────────────────────────────────────┘
```

## Two-year roadmap

### Phase 1 — Gen X Vitamins own-store (months 0-6)
- **Status:** Storefront shipped (this commit). Backend, payments, subscriptions, deploy next.
- **Goal:** Prove the model. Save the $3-5/order Shopify tax. Document everything publicly.
- **Target:** 100 orders/mo by month 6. Break-even on ops.

### Phase 2 — Package the stack (months 6-12)
- Fork Gen X Vitamins' Medusa setup into a **white-label supplement platform**.
- Target: 10-50 person supplement brands getting squeezed by Shopify.
- **Pricing:** $99/mo flat. 0% platform cut. Native subscriptions, reviews, email, Stripe Connect Express.
- Rename the alpha1-ai-platform's agents for the vitamin vertical (ad copy, product descriptions, support, review replies) — this is the **invisible middleware** play.

### Phase 3 — Grow the merchant base (months 12-24)
- 50 merchants × $99 = $5K MRR.
- Case study: your own Gen X Vitamins numbers.
- 2 FTE on the platform, 1 on content/community.
- Stretch: 300-500 merchants, $30-50K MRR.

## Why these choices

### Why Medusa.js, not WooCommerce / Saleor
- Node.js/TypeScript (same lang as storefront → one codebase to reason about)
- Headless-first — no theme layer getting in the way
- MIT license, 37K+ stars, strong subscription support
- Easy to fork into a multi-tenant platform in Phase 2

### Why Square, not Stripe
- Lower rate on card-present eventual expansion (2.6% vs 2.9%)
- You already have a Square account
- Same processor for any future in-person pop-up events
- No "platform penalty" — Shopify's 2% tax on non-Shopify-Payments doesn't apply when you're not on Shopify

### Why n8n, not Zapier / Shopify Flow
- Self-hosted → unlimited workflow runs on a $5 VPS
- 400+ built-in integrations
- Open source → never gets acqui-killed

### Why Cloudflare Pages, not Vercel
- Vercel is fine, but Cloudflare includes R2 (image CDN) and KV (edge caching) in the same free tier
- Zero cold starts
- No per-seat pricing surprises

## The invisible-middleware play (Phase 2+)

**`alpha1-ai-platform` in this repo is the Phase 2 product** — repurposed for supplement brands:

| Alpha1 agent | Supplement-brand use |
|---|---|
| Marketing Specialist | Ad copy, email subject lines, Meta ad variants |
| Technical Writer | Product descriptions, FDA structure/function compliance notes |
| QA Engineer | Review response automation, support ticket triage |
| Senior Developer | Shopify-to-Medusa migration tooling |
| Project Manager | Launch checklists, QBR prep |

**Pricing:** $99-299/mo depending on volume. Pure SaaS margin, no inventory, no payments risk, no PCI.

This is the business where **you only win** — no cut of merchant sales, you're a software vendor with a defensible niche.

## Owned-asset priorities (ranked by leverage)

1. **Email list** — append every order, every abandoned cart, every newsletter signup to a Postgres table you own. Export it, back it up, own it forever.
2. **Content library** — every "Escape from Shopify" post, every product explainer, every review goes in `content/`. Appreciates forever.
3. **Software** — this repo. Fork-able, white-label-able, sell-able.
4. **Supplier relationships** — direct with a GMP-certified manufacturer, not through a dropshipper. (To-do.)
