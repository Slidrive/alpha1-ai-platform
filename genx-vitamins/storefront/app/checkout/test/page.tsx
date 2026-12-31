import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TestCheckout from "@/components/TestCheckout";
import { checkoutMode } from "@/lib/checkout-mode";

export const metadata: Metadata = { title: "Practice checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function TestCheckoutPage() {
  if (checkoutMode() !== "test") notFound();
  return <TestCheckout />;
}
