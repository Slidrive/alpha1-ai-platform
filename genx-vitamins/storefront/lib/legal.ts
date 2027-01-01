import { FREE_SHIPPING_AT, SHIPPING_FLAT, money } from "./products";

/** Drafts for an attorney to review. Each part is a heading followed by paragraphs. */
export const LEGAL: Record<string, { title: string; parts: string[][] }> = {
  shipping: {
    title: "Shipping",
    parts: [
      ["Where we ship", "United States addresses only."],
      ["What it costs", `${money(SHIPPING_FLAT)} on orders under ${money(FREE_SHIPPING_AT)}. Free at ${money(FREE_SHIPPING_AT)} or more. You see the cost before you pay.`],
      ["Separate packages", "Supplements and clothes come from different makers, so one order can arrive in more than one package. You pay for shipping once."],
      ["Lost or damaged", "Tell us through the contact page within 30 days of your order. We'll send a replacement or refund you."],
    ],
  },
  returns: {
    title: "Returns and cancellations",
    parts: [
      ["Cancel", "Ask on the Track order page. If nothing has gone to a maker yet, we'll cancel it and refund everything."],
      ["Return", "Ask within 30 days of delivery. Unopened supplements and unworn clothes get a full refund of the product price."],
      ["Something wrong with it", "If it arrived damaged, wrong or defective, we pay for the return and refund or replace it, opened or not."],
      ["Opened supplements", "We can't resell them, so we only refund opened ones if something was wrong."],
      ["When you get your money", "Refunds go back to the card you used."],
    ],
  },
  terms: {
    title: "Terms",
    parts: [
      ["Who can buy", "You must be 18 or older."],
      ["Not medical advice", "We sell supplements, clothes and gear. We aren't a clinic, and nothing here diagnoses, treats, cures or prevents a disease. Talk to your doctor before you start a supplement, especially if you take medication, have a health condition, or are pregnant or nursing."],
      ["Bad reactions", "Stop using the product and get medical help if you need it. Then tell us on the contact page and pick “Bad reaction to a product.”"],
      ["Prices", "We can change a price for future orders, not for one you already placed. If a price is an obvious mistake, we'll cancel and refund the order."],
      ["Monthly programs", "These aren't open yet. Their full terms will appear here, and you'll agree to them separately, before anyone is charged."],
      ["Workouts", "The online gym isn't open yet. Its terms will be added before it is."],
    ],
  },
  privacy: {
    title: "Privacy",
    parts: [
      ["What we keep", "Your order, name, email and shipping address, so we can send what you bought and handle returns. If you join a list, we keep your email. If you write to us, we keep the message until we've dealt with it."],
      ["What we don't keep", "Card numbers. Payment happens on Stripe's page and we never see the number. What you pick in the program planner and the week planner isn't saved."],
      ["Who sees it", "The maker that ships your order gets your name and address. Some also get your email. Stripe handles payment. An email service sends our messages. We don't sell your information."],
      ["Photos and plans", "The AI Dressing Room and food plans aren't open. When they are, photos, plans and health answers will be used once and not stored."],
      ["Your browser", "We save your cart in your own browser. We don't use advertising trackers."],
      ["Erase it", "Every list email has a link to leave, which erases your address. For anything else, write to us. We may have to keep order records for tax and safety reasons."],
    ],
  },
};
