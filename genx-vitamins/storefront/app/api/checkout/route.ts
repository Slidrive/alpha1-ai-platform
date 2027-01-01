import { CheckoutError, adultOnly, failure, limit, pricedCart, readJson, startStripeCheckout } from "@/lib/checkout";
import { checkoutMode } from "@/lib/checkout-mode";

export async function POST(req: Request) {
  try {
    const mode = checkoutMode();
    if (mode === "off") throw new CheckoutError("Checkout isn't open yet.", 503);
    limit(req);
    const { lines, adult } = await readJson(req);
    adultOnly(adult);
    if (mode === "test") {
      pricedCart(lines);
      return Response.json({ url: "/checkout/test" });
    }
    return Response.json({ url: await startStripeCheckout(lines) });
  } catch (e) {
    return failure(e);
  }
}
