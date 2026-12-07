"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { SectionTitle } from "@/components/SectionTitle";
import { describeItem } from "@/lib/cart-text";
import { formatBRL } from "@/lib/format";

export default function CheckoutPage() {
  const { items, ready, total, count } = useCart();
  const [cep, setCep] = useState("");
  const [frete, setFrete] = useState<{ valor: number; prazoDias: number; gratis: boolean; regiao: string } | null>(null);
  const [freteErro, setFreteErro] = useState<string | null>(null);
  const [cupom, setCupom] = useState("");
  const [cupomValido, setCupomValido] = useState<{ codigo: string; desconto: number } | null>(null);
  const [cupomErro, setCupomErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!ready) return <div className="min-h-[60vh]" aria-busy="true" />;

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <h1 className="text-3xl font-extrabold">Sua sacola está vazia</h1>
        <p className="mt-3 text-xl text-muted">Adicione um produto antes de finalizar a compra.</p>
        <Link href="/produtos" className="btn-primary mt-8">
          Ver os produtos
        </Link>
      </div>
    );
  }

  // total e frete.valor estão em reais; o desconto do cupom chega em centavos.
  const descontoReais = (cupomValido?.desconto ?? 0) / 100;
  const totalComFrete = Math.max(0, total + (frete?.valor ?? 0) - descontoReais);

  const aplicarCupom = async () => {
    const codigo = cupom.trim().toUpperCase();
    if (!codigo) {
      setCupomValido(null);
      setCupomErro(null);
      return;
    }
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })), cep: cep.replace(/\D/g, "") || undefined, coupon: codigo }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCupomErro(data.error || "Cupom inválido");
        setCupomValido(null);
        return;
      }
      if (data.couponApplied) {
        setCupomValido({ codigo, desconto: data.discountCents ?? 0 });
        setCupomErro(null);
      } else {
        setCupomErro("Cupom não aplicável a este valor");
        setCupomValido(null);
      }
    } catch {
      setCupomErro("Não foi possível validar o cupom");
      setCupomValido(null);
    }
  };

  const handleCheckout = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })), cep: cep.replace(/\D/g, "") || undefined, coupon: cupom.trim().toUpperCase() || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Erro ao criar pagamento");
      if (!data.init_point) throw new Error("Resposta inválida do Mercado Pago");
      window.location.href = data.init_point;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível iniciar o pagamento. Tente novamente.");
      setLoading(false);
    }
  };

  const calcularFreteCep = async () => {
    const cepLimpo = cep.replace(/\D/g, "");
    if (cepLimpo.length !== 8) {
      setFrete(null);
      setFreteErro(null);
      return;
    }
    try {
      const res = await fetch(`/api/frete?cep=${cepLimpo}&subtotal=${Math.round(total * 100)}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setFreteErro(data.error || "Erro ao calcular frete");
        setFrete(null);
        return;
      }
      const data = await res.json();
      setFrete({
        valor: data.valor,
        prazoDias: data.prazoDias,
        gratis: data.gratis,
        regiao: data.regiao,
      });
      setFreteErro(null);
    } catch {
      setFreteErro("Não foi possível calcular o frete.");
      setFrete(null);
    }
  };

  const etapas = ["Sacola", "Pagamento", "Confirmação"];

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-6 md:py-16">
      <ol aria-label="Etapas da compra" className="mb-8 flex flex-wrap gap-2 text-sm font-extrabold">
        {etapas.map((e, i) => (
          <li
            key={e}
            aria-current={i === 1 ? "step" : undefined}
            className={`flex items-center gap-2 rounded-full border-[3px] border-ink px-3 py-1 ${i === 1 ? "bg-sun shadow-[3px_3px_0_var(--ink)]" : "bg-bg-soft text-muted"}`}
          >
            <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-ink text-xs text-paper">{i + 1}</span>
            {e}
          </li>
        ))}
      </ol>

      <SectionTitle as="h1" kicker="Quase lá" title="Revise e pague" subtitle="Confira os itens. Você paga no ambiente seguro do Mercado Pago." />

      <section aria-labelledby="itens" className="ticket mt-8">
        <div className="ticket-head flex items-center justify-between gap-3 px-5 py-3">
          <h2 id="itens" className="font-display text-xl">Seu pedido</h2>
          <span className="badge">{count} {count === 1 ? "item" : "itens"}</span>
        </div>

        <ul className="divide-y-2 divide-dashed divide-ink/40 px-5">
          {items.map((item) => (
            <li key={item.productId} className="flex justify-between gap-4 py-4">
              <div>
                <p className="font-bold text-ink">{item.quantity}x {item.name}</p>
                <p className="text-sm text-muted">{describeItem(item)}</p>
              </div>
              <span className="font-extrabold text-ink">{formatBRL(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>

        <div className="space-y-4 border-t-[3px] border-dashed border-ink px-5 py-5">
          {/* Cupom */}
          <div>
            <label htmlFor="cupom" className="mb-1 block text-sm font-extrabold uppercase tracking-wider">Cupom de desconto</label>
            <div className="flex gap-2">
              <input
                id="cupom"
                type="text"
                maxLength={20}
                placeholder="Digite o cupom"
                value={cupom}
                onChange={(e) => setCupom(e.target.value)}
                className="input flex-1"
              />
              <button type="button" className="btn-secondary !min-h-11 !px-5 !py-2" onClick={aplicarCupom} disabled={loading}>
                Aplicar
              </button>
            </div>
            {cupomErro && <p role="alert" className="mt-1 text-sm font-bold text-ink">⚠ {cupomErro}</p>}
            {cupomValido && (
              <p className="mt-1 text-sm font-extrabold text-leaf">
                ✓ Cupom {cupomValido.codigo}: -{formatBRL(cupomValido.desconto / 100)}
              </p>
            )}
          </div>

          {/* Frete */}
          <div>
            <label htmlFor="cep" className="mb-1 block text-sm font-extrabold uppercase tracking-wider">CEP para o frete</label>
            <input
              id="cep"
              type="text"
              inputMode="numeric"
              maxLength={9}
              placeholder="00000-000"
              value={cep}
              onChange={(e) => setCep(e.target.value)}
              onBlur={calcularFreteCep}
              className="input"
            />
            {freteErro && <p role="alert" className="mt-1 text-sm font-bold text-ink">⚠ {freteErro}</p>}
            {frete && (
              <p className="mt-2 text-sm font-medium text-muted">
                {frete.regiao} · prazo de {frete.prazoDias} dias úteis
              </p>
            )}
          </div>
        </div>

        <dl className="space-y-2 border-t-[3px] border-dashed border-ink px-5 py-5 text-base">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Subtotal</dt>
            <dd className="font-bold">{formatBRL(total)}</dd>
          </div>
          {cupomValido && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Desconto do cupom</dt>
              <dd className="font-bold text-leaf">-{formatBRL(descontoReais)}</dd>
            </div>
          )}
          {frete && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Frete</dt>
              <dd className={frete.gratis ? "font-extrabold text-leaf" : "font-bold"}>
                {frete.gratis ? "Grátis" : formatBRL(frete.valor)}
              </dd>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-4 border-t-2 border-ink pt-3">
            <dt className="font-display text-xl">Total</dt>
            <dd className="price-tag text-3xl">{formatBRL(totalComFrete)}</dd>
          </div>
        </dl>
        <div className="barcode" aria-hidden="true" />
      </section>

      {error && (
        <p role="alert" className="alert mt-6">
          {error}{" "}
          <Link href="/carrinho" className="font-bold underline underline-offset-4">
            Voltar para a sacola
          </Link>
        </p>
      )}

      <button type="button" className="btn-primary mt-8 w-full" disabled={loading} aria-busy={loading} onClick={handleCheckout}>
        {loading ? "Abrindo o Mercado Pago..." : `Pagar ${formatBRL(totalComFrete)} com Pix ou cartão`}
      </button>
      <p className="mt-4 text-center text-sm text-muted">
        Não guardamos dados do seu cartão.{" "}
        <Link href="/carrinho" className="font-bold underline underline-offset-4 hover:text-leaf">Voltar para a sacola</Link>
      </p>
    </div>
  );
}
