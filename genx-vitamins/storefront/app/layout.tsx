import type { Metadata } from "next";
import "@fontsource/saira/latin-600.css";
import "@fontsource/saira/latin-700.css";
import "@fontsource/barlow/latin-400.css";
import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow/latin-700.css";
import "./globals.css";
import { BrandDefs } from "@/components/Brand";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Gen X Vitamins: supplements that earn their keep", template: "%s | Gen X Vitamins" },
  description: "Supplements, apparel and gear for people over 40 who read the label.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <BrandDefs />
        <Nav />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
