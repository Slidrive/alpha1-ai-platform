import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/lib/products";
import { siteUrl } from "@/lib/text";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/vitamins", "/shop", "/program", "/fitness", "/quality", "/about", "/contact", ...PRODUCTS.map((p) => `/product/${p.handle}`)].map((p) => ({ url: siteUrl() + p }));
}
