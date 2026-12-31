import { recordStripeOrder, verifyEvent } from "@/lib/checkout";
import { checkoutMode } from "@/lib/checkout-mode";

const PAID = ["checkout.session.completed", "checkout.session.async_payment_succeeded"];

export async function POST(req: Request) {
  if (!checkoutMode().startsWith("stripe")) return new Response("Off", { status: 404 });
  let event;
  try {
    event = verifyEvent(await req.text(), req.headers.get("stripe-signature") ?? "");
  } catch {
    return new Response("Bad signature", { status: 400 });
  }
  if (!PAID.includes(event.type)) return new Response("Ignored");
  try {
    await recordStripeOrder((event.data.object as { id: string }).id);
    return new Response("Saved");
  } catch (e) {
    // A 500 makes Stripe send it again later, so a paid order isn't lost.
    console.error("order not saved:", event.id, e instanceof Error ? e.message : "unknown error");
    return new Response("Try again", { status: 500 });
  }
}
