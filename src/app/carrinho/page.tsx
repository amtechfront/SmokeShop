"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { describeItem } from "@/lib/cart-text";
import { formatBRL } from "@/lib/format";
import { useCatalog } from "@/components/CatalogProvider";

export default function CarrinhoPage() {
  const { items, ready, total, updateQty, removeItem } = useCart();
  const { getProduct } = useCatalog();

  if (!ready) return <div className="min-h-[60vh]" aria-busy="true" />;

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <h1 className="text-3xl font-extrabold">Sua sacola está vazia</h1>
        <p className="mt-3 max-w-sm text-xl text-ink-muted">Escolha um produto e ele aparece aqui.</p>
        <Link href="/#disponiveis" className="neon-btn mt-8">
          Ver os produtos
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-12 sm:px-6 md:py-16 wrap">
      <h1 className="text-3xl font-extrabold mb-10">Sua sacola</h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <ul className="space-y-5">
          {items.map((item) => {
            const product = getProduct(item.productId);
            return (
              <li key={item.variantId} className="hud p-5 transition-all duration-200 var(--ease-out) group">
                <div className="grid h-24 w-24 flex-none place-items-center rounded bg-[radial-gradient(circle_at_50%_40%,rgba(62,39,35,0.12),transparent_70%)] mb-4">
                  {product ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-20 h-20 object-contain"
                    />
                  ) : null}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-ink">{item.name}</h2>
                    <p className="mt-1 text-xs text-ink-muted">{describeItem(item)}</p>
                    <p className="mt-1 text-folha-700 font-semibold">{formatBRL(item.price)} cada</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="stepper">
                      <button
                        type="button"
                        aria-label={`Diminuir quantidade de ${item.name}`}
                        onClick={() => updateQty(item.variantId, item.quantity - 1)}
                      >
                        −
                      </button>
                      <output aria-live="polite">{item.quantity}</output>
                      <button
                        type="button"
                        aria-label={`Aumentar quantidade de ${item.name}`}
                        disabled={item.quantity >= item.stock}
                        onClick={() => updateQty(item.variantId, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="min-h-11 px-2 text-ink-muted underline underline-offset-4 hover:text-folha-700 transition-colors"
                      onClick={() => removeItem(item.variantId)}
                    >
                      Remover
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <aside aria-labelledby="resumo-sacola" className="h-fit lg:sticky lg:top-24">
          <div className="hud p-6">
            <h2 id="resumo-sacola" className="text-base font-bold mb-4">Resumo</h2>
            <p className="mb-6 flex items-baseline justify-between">
              <span className="text-ink-muted">Total</span>
              <span className="text-3xl font-bold text-terra-800">{formatBRL(total)}</span>
            </p>
            <Link href="/checkout" className="neon-btn w-full mb-4">
              Finalizar compra
            </Link>
            <p className="text-center text-sm text-ink-muted">Pagamento seguro pelo Mercado Pago, com Pix ou cartão.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
