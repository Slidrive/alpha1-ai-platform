import type { Metadata } from "next";
import CartView from "@/components/CartView";
import { catalog } from "@/lib/catalog";
import { checkoutMode } from "@/lib/checkout-mode";

export const metadata: Metadata = { title: "Cart" };
export const dynamic = "force-dynamic"; // reads the checkout settings when the page is opened, not at build

export default function CartPage() {
  return <CartView mode={checkoutMode()} catalog={catalog()} />;
}
