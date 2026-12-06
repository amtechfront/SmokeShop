"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { useCatalog } from "@/components/CatalogProvider";
import { ProductArt } from "@/components/ProductArt";
import { WhatsAppOrderButton } from "@/components/WhatsAppOrderButton";
import { getCategory } from "@/data/categories";
import { formatBRL } from "@/lib/format";

export default function CarrinhoPage() {
  const { items, ready, total, updateQty, removeItem } = useCart();
  const { getProduct } = useCatalog();

  if (!ready) return <div className="min-h-[60vh]" aria-busy="true" />;

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <h1 className="text-2xl font-extrabold">Sua sacola está vazia</h1>
        <p className="mt-3 max-w-sm text-xl text-muted">Escolha alguns produtos e eles aparecem aqui.</p>
        <Link href="/#produtos" className="btn-primary mt-8">Ver os produtos</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 sm:px-6 md:py-12">
      <h1 className="text-3xl font-extrabold">Sua sacola</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <ul className="space-y-4">
          {items.map((item) => {
            const product = getProduct(item.productId);
            return (
              <li key={item.productId} className="card flex gap-4 p-4">
                <div className="thumb grid h-24 w-24 flex-none place-items-center" style={{ "--tint": product ? getCategory(product.category).ink : "#f2b705" } as React.CSSProperties}>
                  {product && <ProductArt art={product.art} ink={getCategory(product.category).ink} className="w-14" />}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold">{item.name}</h2>
                    <p className="mt-1 text-muted">{item.unit}</p>
                    <p className="mt-1">{formatBRL(item.price)} cada</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="stepper">
                      <button type="button" aria-label={`Diminuir quantidade de ${item.name}`} onClick={() => updateQty(item.productId, item.quantity - 1)}>−</button>
                      <output aria-live="polite">{item.quantity}</output>
                      <button type="button" aria-label={`Aumentar quantidade de ${item.name}`} disabled={item.quantity >= item.stock} onClick={() => updateQty(item.productId, item.quantity + 1)}>+</button>
                    </div>
                    <button type="button" className="min-h-11 px-2 text-muted underline underline-offset-4 hover:text-leaf" onClick={() => removeItem(item.productId)}>
                      Remover<span className="sr-only"> {item.name}</span>
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <aside aria-labelledby="resumo-sacola" className="h-fit lg:sticky lg:top-24">
          <div className="card p-6">
            <h2 id="resumo-sacola" className="text-base font-bold">Resumo</h2>
            <p className="mt-4 flex items-baseline justify-between">
              <span className="text-muted">Total</span>
              <span className="text-3xl font-bold">{formatBRL(total)}</span>
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <WhatsAppOrderButton label="Pedir pelo WhatsApp" className="w-full" />
              <p className="text-center text-base text-muted">O pagamento e a entrega são combinados pelo WhatsApp.</p>
              <Link href="/checkout" className="btn-primary w-full">Pagar com Pix ou Cartão</Link>
              <Link href="/#produtos" className="btn-secondary">Continuar comprando</Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
