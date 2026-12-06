"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import type { Product } from "@/types";
import { formatBRL } from "@/lib/format";

export function CartAddedModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const { count } = useCart();
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-6 sm:items-center sm:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-added-modal-titulo"
    >
      <div className="bg-ink text-paper rounded-lg p-5 sm:p-8 w-full sm:max-w-md shadow-2xl border border-sun/30">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-2xl">🛒</span>
          <h2 id="cart-added-modal-titulo" className="text-xl font-extrabold leading-none">
            Adicionado à sacola
          </h2>
        </div>
        <p className="text-sm text-paper/80 mb-4">{product.name}</p>
        <p className="text-sm text-paper/80 mb-6">
          Total na sacola: <span className="text-sun font-bold">{count}</span> item(ns)
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Link href="/carrinho" className="btn-primary w-full sm:w-auto">
            Ver sacola
          </Link>
          <button
            type="button"
            className="btn-secondary w-full sm:w-auto border-sun/30 hover:bg-sun/10 hover:text-paper"
            aria-label="Fechar"
            onClick={onClose}
          >
            Continuar comprando
          </button>
        </div>
      </div>
      <button
        type="button"
        className="absolute top-6 right-6 h-10 min-w-[44px] text-paper/60 hover:text-paper"
        aria-label="Fechar"
        onClick={onClose}
      >
        ✕
      </button>
    </div>
  );
}
