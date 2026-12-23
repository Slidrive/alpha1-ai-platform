# Backend — Medusa.js commerce engine

**Status:** Scaffold stub. Install happens in Phase 2.

## What goes here (Phase 2)

- Medusa.js 2.x backend
- PostgreSQL schema + migrations
- Product seeds matching `storefront/lib/products.ts`
- Square payment provider
- Native subscription module (replaces ReCharge)
- Admin dashboard

## Setup (when we get here)

```bash
cd backend
npx create-medusa-app@latest .
# or clone a Medusa starter
```

## Deploy target

- Railway or Fly.io for the API ($15/mo)
- Supabase or Neon for Postgres (free tier)
- Cloudflare R2 for product images

## Trigger command

Say "stand up Medusa backend" and this folder gets populated with a working Medusa install seeded with the 12 Gen X products.
