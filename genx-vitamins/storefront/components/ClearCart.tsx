"use client";

import { useEffect } from "react";
import { clearCartAfterCheckout } from "@/lib/cart";

export default function ClearCart() {
  useEffect(clearCartAfterCheckout, []);
  return null;
}
