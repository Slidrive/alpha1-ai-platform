// Prints a new owner password and authenticator secret. Put them in the server's settings, never in a chat or in the code.
import { randomBytes } from "node:crypto";
const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const secret = [...randomBytes(32)].map((b) => A[b % 32]).join("");
console.log(`ADMIN_PASSWORD=${randomBytes(15).toString("base64url")}\nADMIN_TOTP_SECRET=${secret}\n\nAdd the secret to your authenticator app as "Gen X owner" (choose "enter a setup key", time based).`);
