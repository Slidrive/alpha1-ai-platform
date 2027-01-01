import { CheckoutError, failure, limit, readJson } from "@/lib/checkout";
import { EMAIL } from "@/lib/text";
import { isList, join } from "@/lib/waitlist";

export async function POST(req: Request) {
  try {
    limit(req, "waitlist", 5);
    const { email, list, website } = await readJson(req);
    if (website) return Response.json({ ok: true }); // hidden field only bots fill in
    if (typeof email !== "string" || !EMAIL.test(email.trim())) throw new CheckoutError("Check the email address.");
    if (!isList(list)) throw new CheckoutError("Bad request.");
    join(email, list);
    return Response.json({ ok: true });
  } catch (e) {
    return failure(e, "That didn't save. Try again in a minute.");
  }
}
