import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { checkoutMode } from "./checkout-mode";

const COOKIE = "gx_owner";
const HOURS = 12;
const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
const key = () => createHash("sha256").update(`session|${process.env.ADMIN_PASSWORD}|${process.env.ADMIN_TOTP_SECRET ?? ""}`).digest();
const sign = (exp: string) => createHmac("sha256", key()).update(exp).digest("base64url");

/** Off until there's a long password. Real sales also require the phone code. */
export function adminReady(): "ok" | "off" | "needs-code" {
  if ((process.env.ADMIN_PASSWORD ?? "").length < 12) return "off";
  return checkoutMode() === "stripe-live" && !process.env.ADMIN_TOTP_SECRET ? "needs-code" : "ok";
}
export const usesCode = () => Boolean(process.env.ADMIN_TOTP_SECRET);

/** The six-digit code an authenticator app shows (RFC 6238). */
export function totp(secret: string, step: number): string {
  const bits = [...secret.toUpperCase().replace(/[^A-Z2-7]/g, "")].map((c) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0")).join("");
  const raw = Buffer.from((bits.match(/.{8}/g) ?? []).map((b) => parseInt(b, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const h = createHmac("sha1", raw).update(counter).digest();
  const at = h[19] & 15;
  return String((h.readUInt32BE(at) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

let lastStep = 0;
export function checkLogin(password: string, code: string, now = Date.now()): boolean {
  if (adminReady() !== "ok") return false;
  const okPassword = same(password, process.env.ADMIN_PASSWORD!);
  if (!usesCode()) return okPassword;
  const step = Math.floor(now / 30_000);
  // Each code works once.
  const hit = [step - 1, step, step + 1].find((s) => s > lastStep && same(code.replace(/\s/g, ""), totp(process.env.ADMIN_TOTP_SECRET!, s)));
  if (!okPassword || !hit) return false;
  lastStep = hit;
  return true;
}

export async function signIn() {
  const exp = String(Date.now() + HOURS * 3_600_000);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true, sameSite: "strict", path: "/admin", maxAge: HOURS * 3600, secure: Boolean(process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://")),
  });
}
export const signOut = async () => (await cookies()).delete({ name: COOKIE, path: "/admin" });

export async function isOwner(): Promise<boolean> {
  if (adminReady() !== "ok") return false;
  const [exp, sig] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return Boolean(exp && sig && same(sig, sign(exp)) && Number(exp) > Date.now());
}
