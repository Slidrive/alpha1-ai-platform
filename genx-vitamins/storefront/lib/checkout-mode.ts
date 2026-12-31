export type CheckoutMode = "off" | "test" | "stripe-test" | "stripe-live";

/** Stripe opens only when both of its secrets are set, so a paid order can always be recorded. */
export function checkoutMode(): CheckoutMode {
  const key = process.env.STRIPE_SECRET_KEY;
  if (key) {
    if (!process.env.STRIPE_WEBHOOK_SECRET) return "off";
    if (/^(sk|rk)_live_/.test(key)) return "stripe-live";
    return /^(sk|rk)_test_/.test(key) ? "stripe-test" : "off";
  }
  return process.env.CHECKOUT_TEST_MODE === "1" ? "test" : "off";
}
