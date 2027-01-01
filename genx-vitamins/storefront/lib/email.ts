import { all, run } from "./db";

type Mail = { key: string; to: string; subject: string; body: string; practice?: boolean; leaveUrl?: string };

export const emailOn = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

/** Queues an email once per key. Practice mail, and all mail before an email service is connected, stays in the test inbox. */
export function queueEmail(m: Mail) {
  run(
    "INSERT OR IGNORE INTO emails (dedupe, recipient, subject, body, leave_url, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    m.key, m.to, m.subject, m.body, m.leaveUrl ?? null, m.practice || !emailOn() ? "inbox" : "queued", Date.now(),
  );
}

/** Tells the owner something needs them. */
export function alertOwner(key: string, subject: string, body: string) {
  if (process.env.OWNER_EMAIL) queueEmail({ key, to: process.env.OWNER_EMAIL, subject, body });
}

type Row = { id: number; dedupe: string; recipient: string; subject: string; body: string; leave_url: string | null; attempts: number };

export async function sendQueuedEmails(now = Date.now()) {
  if (!emailOn()) return;
  for (const m of all<Row>("SELECT * FROM emails WHERE status = 'queued' AND next_at <= ? ORDER BY id LIMIT 20", now)) {
    // Claim it for two minutes so two workers can't both send it.
    if (!run("UPDATE emails SET next_at = ?, attempts = attempts + 1 WHERE id = ? AND status = 'queued' AND next_at <= ?", now + 120_000, m.id, now)) continue;
    let status = 0;
    try {
      const res = await fetch(`${process.env.RESEND_URL || "https://api.resend.com"}/emails`, {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": `genx-${m.id}-${m.dedupe}`.slice(0, 250) },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM, to: [m.recipient], subject: m.subject, text: m.body,
          ...(m.leave_url && { headers: { "List-Unsubscribe": `<${m.leave_url}>` } }),
        }),
        signal: AbortSignal.timeout(15_000),
      });
      status = res.status;
    } catch {}
    if (status >= 200 && status < 300) run("UPDATE emails SET status = 'sent' WHERE id = ?", m.id);
    else {
      const giveUp = m.attempts >= 5 || (status >= 400 && status < 500 && status !== 429 && status !== 409);
      run("UPDATE emails SET status = ?, next_at = ? WHERE id = ?", giveUp ? "failed" : "queued", now + 60_000 * 4 ** m.attempts, m.id);
      console.error(`email ${m.id} not sent, status ${status || "no answer"}`);
    }
  }
}
