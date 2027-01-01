import { CheckoutError, failure, limit, readJson } from "@/lib/checkout";
import { run } from "@/lib/db";
import { alertOwner } from "@/lib/email";
import { EMAIL, siteUrl } from "@/lib/text";

export async function POST(req: Request) {
  try {
    limit(req, "contact", 3);
    const b = await readJson(req);
    if (b.website) return Response.json({ ok: true });
    const get = (k: string, max: number) => String(b[k] ?? "").trim().slice(0, max);
    const [name, email, topic, message] = [get("name", 120), get("email", 250), get("topic", 60), get("message", 5000)];
    if (!name || !message) throw new CheckoutError("Add your name and a message.");
    if (!EMAIL.test(email)) throw new CheckoutError("Check the email address.");
    run("INSERT INTO messages (name, email, topic, body, created_at) VALUES (?, ?, ?, ?, ?)", name, email, topic, message, Date.now());
    alertOwner(`message:${Date.now()}`, `${topic === "Bad reaction to a product" ? "URGENT: bad reaction reported" : "New message"} on the site`, `Read it here: ${siteUrl()}/admin`);
    return Response.json({ ok: true });
  } catch (e) {
    return failure(e, "Your message didn't send. Try again in a minute.");
  }
}
