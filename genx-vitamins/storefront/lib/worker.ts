import { all, one, run } from "./db";
import { alertOwner, sendQueuedEmails } from "./email";
import { NEEDS_OWNER, runShipments } from "./fulfill";
import { usd } from "./text";

const DAY = 86_400_000;

export const salesSince = (since: number) =>
  one<{ n: number; cents: number }>("SELECT COUNT(*) n, COALESCE(SUM(total_cents), 0) cents FROM orders WHERE kind = 'live' AND status = 'open' AND created_at > ?", new Date(since).toISOString())!;
export const waitingOnOwner = () =>
  one<{ n: number }>(`SELECT (SELECT COUNT(*) FROM shipments WHERE status IN ${NEEDS_OWNER}) + (SELECT COUNT(*) FROM requests WHERE status = 'open') + (SELECT COUNT(*) FROM messages) n`)!.n;
export const listCounts = () => all<{ list: string; n: number }>("SELECT list, COUNT(*) n FROM waitlist WHERE confirmed = 1 GROUP BY list");

function dailyReport(now: number) {
  const phoenix = new Date(now - 7 * 3_600_000); // Arizona stays on UTC-7 all year
  if (phoenix.getUTCHours() < 8) return;
  const s = salesSince(now - DAY);
  alertOwner(`report:${phoenix.toISOString().slice(0, 10)}`, "Gen X daily report", [
    `Orders in the last day: ${s.n}`, `Sales: ${usd(s.cents)}`, `Waiting on you: ${waitingOnOwner()}`,
    ...listCounts().map((l) => `${l.list} list: ${l.n}`),
  ].join("\n"));
}

export async function tick(now = Date.now()) {
  run("DELETE FROM waitlist WHERE confirmed = 0 AND created_at < ?", now - 7 * DAY);
  run("DELETE FROM emails WHERE created_at < ? AND status != 'queued'", now - 90 * DAY);
  dailyReport(now);
  await runShipments(now);
  await sendQueuedEmails(now);
}

const g = globalThis as unknown as { __genxWorker?: boolean };

/** Runs every ten seconds inside the site's own server. */
export function startWorker() {
  if (g.__genxWorker) return;
  g.__genxWorker = true;
  const loop = async () => {
    await tick().catch((e) => console.error("worker:", e instanceof Error ? e.message : "unknown error"));
    setTimeout(loop, 10_000).unref();
  };
  void loop();
}
