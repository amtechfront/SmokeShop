"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { MAX_QTY_PER_LINE } from "@/data/categories";
import type { Product } from "@/types";

export function AddToCart({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const max = Math.min(product.stock, MAX_QTY_PER_LINE);

  if (product.stock === 0) {
    return <p role="status" className="alert">Este produto está esgotado por enquanto.</p>;
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        <div className="stepper">
          <button type="button" aria-label="Diminuir quantidade" disabled={qty <= 1} onClick={() => { setQty(qty - 1); setAdded(false); }}>−</button>
          <output aria-live="polite">{qty}</output>
          <button type="button" aria-label="Aumentar quantidade" disabled={qty >= max} onClick={() => { setQty(qty + 1); setAdded(false); }}>+</button>
        </div>
        <button type="button" className="btn-primary" onClick={() => { addItem(product, qty); setAdded(true); }}>Colocar na sacola</button>
      </div>
      {product.stock <= 5 && <p className="mt-3 text-leaf">Restam só {product.stock} no estoque.</p>}
      {added && (
        <p role="status" className="alert alert-ok mt-4 flex flex-wrap items-center justify-between gap-3">
          <span>✓ Colocado na sacola.</span>
          <span className="flex gap-4 font-semibold">
            <Link href="/carrinho" className="underline underline-offset-4">Ver sacola</Link>
            <Link href="/#produtos" className="underline underline-offset-4">Continuar vendo</Link>
          </span>
        </p>
      )}
    </div>
  );
}
