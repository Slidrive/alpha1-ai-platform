import { randomBytes } from "node:crypto";
import { one, run } from "./db";
import { queueEmail } from "./email";
import { siteUrl } from "./text";

export const LISTS = {
  fitness: "Gen X Fitness opening",
  program: "Gen X Program opening",
} as const;
export type List = keyof typeof LISTS;
export const isList = (v: unknown): v is List => typeof v === "string" && Object.hasOwn(LISTS, v);

/** Keeps the email only. Nobody is on the list until they click the link we send. */
export function join(email: string, list: List) {
  const e = email.trim().toLowerCase();
  run("INSERT OR IGNORE INTO waitlist (email, list, token, created_at) VALUES (?, ?, ?, ?)", e, list, randomBytes(24).toString("base64url"), Date.now());
  const r = one<{ token: string; confirmed: number }>("SELECT token, confirmed FROM waitlist WHERE email = ? AND list = ?", e, list)!;
  if (r.confirmed) return;
  const url = `${siteUrl()}/list/${r.token}`;
  queueEmail({
    key: `confirm:${r.token}:${new Date().toISOString().slice(0, 10)}`, to: e, leaveUrl: url, subject: "One more step to join the list",
    body: `You asked us to tell you about: ${LISTS[list]}.\n\nConfirm here:\n${url}\n\nIf this wasn't you, ignore this email and we'll erase your address in a week.`,
  });
}

export const findToken = (token: string) => one<{ list: List; confirmed: number }>("SELECT list, confirmed FROM waitlist WHERE token = ?", token);
export const confirmToken = (token: string) => run("UPDATE waitlist SET confirmed = 1 WHERE token = ?", token);
/** Leaving the list erases the address. */
export const leave = (token: string) => run("DELETE FROM waitlist WHERE token = ?", token);
