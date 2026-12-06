"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { MAX_QTY_PER_LINE } from "@/data/categories";
import type { Product } from "@/types";
import { CartAddedModal } from "@/components/CartAddedModal";

export function AddToCart({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const max = Math.min(product.stock, MAX_QTY_PER_LINE);

  if (product.stock === 0) {
    return <p role="status" className="alert">Este produto está esgotado por enquanto.</p>;
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        <div className="stepper">
          <button type="button" aria-label="Diminuir quantidade" disabled={qty <= 1} onClick={() => setQty(qty - 1)}>−</button>
          <output aria-live="polite">{qty}</output>
          <button type="button" aria-label="Aumentar quantidade" disabled={qty >= max} onClick={() => setQty(qty + 1)}>+</button>
        </div>
        <button type="button" className="btn-primary" onClick={() => { addItem(product, qty); setModalOpen(true); }}>Colocar na sacola</button>
      </div>
      {product.stock <= 5 && <p className="mt-3 text-leaf">Restam só {product.stock} no estoque.</p>}
      {modalOpen && <CartAddedModal product={product} onClose={() => setModalOpen(false)} />}
    </div>
  );
}

export default AddToCart;
