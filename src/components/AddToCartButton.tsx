"use client";

import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import type { Product } from "@/types";
import { describeItem } from "@/lib/cart-text";
import { formatBRL } from "@/lib/format";

export function AddToCartButton({ product }: { product: Product }) {
  const [selectedSize, setSelectedSize] = useState<string>(product.variants[0]?.size ?? "U");
  const [message, setMessage] = useState<string | null>(null);
  const { addItem } = useCart();

  const variant = product.variants.find((v) => v.size === selectedSize);

  const handleAdd = () => {
    if (!variant) return;
    if (variant.stock <= 0) {
      setMessage("Este produto está esgotado.");
      return;
    }
    addItem(product, variant, 1);
    setMessage(`Manda pra casa: ${product.name} (${variant.size})`);
    setTimeout(() => setMessage(null), 3000);
  };

  return (
    <div className="space-y-4">
      {product.variants.map((v) => (
        <button
          key={v.id}
          type="button"
          onClick={() => setSelectedSize(v.size)}
          className={`px-4 py-2 border-2 border-border text-sm font-heading uppercase tracking-[0.08em] transition-all duration-120 var(--ease-out) ${
            selectedSize === v.size
              ? "bg-accent text-bg-base border-[#000] shadow-[4px_4px_0_#000]"
              : v.stock <= 0
                ? "border-border text-text-muted opacity-40 cursor-not-allowed"
                : "border-border text-text-primary hover:border-accent hover:bg-bg-elevated"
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
        className="btn-primary w-full"
      >
        Manda pra casa
      </button>
      {variant && (
        <p className="text-sm text-text-muted">{describeItem({ size: variant.size })} — {formatBRL(variant.stock > 0 ? product.price : 0)}</p>
      )}
    </div>
  );
}
