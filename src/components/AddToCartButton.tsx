"use client";

import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import type { Product } from "@/types";
import { describeItem } from "@/lib/cart-text";
import { formatBRL } from "@/lib/format";

export function AddToCartButton({ product }: { product: Product }) {
  const [message, setMessage] = useState<string | null>(null);
  const { addItem } = useCart();

  const handleAdd = () => {
    if (product.stock <= 0) {
      setMessage("Este produto está esgotado.");
      return;
    }
    addItem(product, 1);
    setMessage(`Manda pra casa: ${product.name}`);
    setTimeout(() => setMessage(null), 3000);
  };

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={handleAdd}
        disabled={product.stock <= 0}
        className={`btn-primary w-full ${product.stock <= 0 ? "opacity-40 cursor-not-allowed" : ""}`}
      >
        {product.stock <= 0 ? "Esgotado" : "Manda pra casa"}
      </button>
      {message && <p role="status" className="alert-ok">{message}</p>}
      <p className="text-sm text-text-muted">{describeItem(product)} — {formatBRL(product.stock > 0 ? product.price : 0)}</p>
    </div>
  );
}
