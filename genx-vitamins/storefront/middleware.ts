import { NextResponse, type NextRequest } from "next/server";

/** Keeps the test site private (SITE_PASSWORD) and out of search engines until SITE_PUBLIC=1. */
export function middleware(req: NextRequest) {
  const password = process.env.SITE_PASSWORD;
  // Stripe can't type a password. Its messages are checked by signature instead.
  if (password && req.nextUrl.pathname !== "/api/stripe-webhook") {
    let given = "";
    try {
      given = atob(req.headers.get("authorization")?.replace(/^Basic /, "") ?? "").split(":").slice(1).join(":");
    } catch {}
    if (given !== password) {
      return new NextResponse("This site is private for now.", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Gen X preview"', "X-Robots-Tag": "noindex" } });
    }
  }
  const res = NextResponse.next();
  if (process.env.SITE_PUBLIC !== "1") res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}
// Logo files stay open: iPhones don't send the password when they load a video.
export const config = { matcher: "/((?!_next/static|_next/image|brand/).*)" };
