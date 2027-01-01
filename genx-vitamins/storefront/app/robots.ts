import type { MetadataRoute } from "next";
export const dynamic = "force-dynamic";
export default function robots(): MetadataRoute.Robots {
  if (process.env.SITE_PUBLIC !== "1") return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/cart", "/checkout", "/order", "/track", "/list"] }, sitemap: `${process.env.NEXT_PUBLIC_SITE_URL}/sitemap.xml` };
}
