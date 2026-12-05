"use client";

import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import type { Product } from "@/types";
import { describeItem } from "@/lib/cart-text";
import { formatBRL } from "@/lib/format";

export function AddToCartButton({ product }: { product: Product }) {
  const [selectedSize, setSelectedSize] = useState<string>(product.variants[0]?.size ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const { addItem } = useCart();

  const variant = product.variants.find((v) => v.size === selectedSize);

  const handleAdd = () => {
    if (!variant) return;
    if (variant.stock <= 0) {
      setMessage("Este produto está esgotado.");
      return;
    }
    addItem(product, variant, undefined, 1);
    setMessage(`Adicionado ao carrinho: ${product.name} (${variant.size})`);
    setTimeout(() => setMessage(null), 3000);
  };

  return (
    <div className="space-y-4">
      {product.variants.map((v) => (
        <button
          key={v.id}
          type="button"
          onClick={() => setSelectedSize(v.size)}
          className={`px-4 py-2 border rounded text-sm font-medium transition-all duration-200 var(--ease-out) ${
            selectedSize === v.size
              ? "bg-terra-800 text-terra-50 border-terra-800 shadow-md"
              : v.stock <= 0
                ? "border-terra-300 text-tinta-700 opacity-50 cursor-not-allowed"
                : "border-terra-300 text-tinta-700 hover:border-folha-600 hover:bg-folha-50"
          }`}
          disabled={v.stock <= 0}
        >
          {v.size} {v.stock <= 0 && " - esgotado"}
        </button>
      ))}
      {message && <p role="status" className="alert-ok">{message}</p>}
      <button
        type="button"
        onClick={handleAdd}
        disabled={!variant || variant.stock <= 0}
        className="neon-btn w-full"
      >
        Adicionar ao carrinho
      </button>
      {variant && (
        <p className="text-sm text-ink-muted">{describeItem({ size: variant.size })} — {formatBRL(variant.stock > 0 ? product.price : 0)}</p>
      )}
    </div>
  );
}
