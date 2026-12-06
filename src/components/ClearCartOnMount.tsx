"use client";

import { useEffect } from "react";
import { useCart } from "@/components/CartProvider";

/** Esvazia a sacola quando a pessoa volta do pagamento. */
export function ClearCartOnMount() {
  const { clear, ready } = useCart();
  useEffect(() => {
    if (ready) clear();
  }, [ready, clear]);
  return null;
}
