# Automations — n8n workflows

**Status:** Phase 2. Workflow exports (JSON) will live here.

## Flows to build

1. **Abandoned cart** — cart updated → wait 1hr → if no checkout, email + SMS
2. **Order confirmation** — new order webhook → branded email via Resend
3. **Shipping update** — Shippo webhook → "your order shipped" email with tracking
4. **Review request** — 14 days post-delivery → email asking for review
5. **Low-stock alert** — inventory < 10 → Slack/email to ops
6. **Subscription churn save** — cancellation attempt → one-time 20% off next shipment offer
7. **New subscriber welcome** — onboarding email series over 7 days

## Host

Self-hosted n8n on a Hetzner CPX11 ($4.78/mo).
`docker compose up -d` → done.

## Replaces

- Klaviyo ($20-200/mo)
- Shopify Flow (gated by plan tier)
- Zapier ($20+/mo per workflow at volume)

## Trigger command

Say "set up n8n flows" and this folder gets the docker-compose + the 7 workflow JSON exports.
