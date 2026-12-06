"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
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
        <p className="mt-3 text-xl text-ink-muted">Adicione um produto antes de finalizar a compra.</p>
        <Link href="/#disponiveis" className="btn-primary mt-8">
          Ver os produtos
        </Link>
      </div>
    );
  }

  const totalComFrete = total + (frete?.valor ?? 0) - (cupomValido?.desconto ?? 0);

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

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-6 md:py-16 wrap">
      <ol aria-label="Etapas da compra" className="mb-8 flex gap-3 text-base text-ink-muted">
        <li>1. Sacola</li>
        <li aria-current="step" className="font-bold text-folha-700">2. Pagamento</li>
        <li>3. Confirmação</li>
      </ol>

      <h1 className="text-3xl font-extrabold mb-2">Revise e pague</h1>
      <p className="mt-2 text-xl text-ink-muted">Confira os itens. Você paga no ambiente seguro do Mercado Pago.</p>

      <section aria-labelledby="itens" className="hud mt-8 p-6">
        <h2 id="itens" className="text-base font-bold mb-4">{count} {count === 1 ? "item" : "itens"}</h2>
        <ul className="mt-4 divide-y divide-terra/30">
          {items.map((item) => (
            <li key={item.productId} className="flex justify-between gap-4 py-4">
              <div>
                <p className="font-semibold text-ink">{item.quantity}x {item.name}</p>
                <p className="text-xs text-ink-muted">{describeItem(item)}</p>
              </div>
              <span className="font-bold text-terra-800">{formatBRL(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>

        {/* Cupom */}
        <div className="mt-6 p-4 border border-terra/30 rounded">
          <div className="flex gap-2 mb-2">
            <input
              id="cupom"
              type="text"
              maxLength={20}
              placeholder="Cupom de desconto"
              value={cupom}
              onChange={(e) => setCupom(e.target.value)}
              className="input flex-1"
            />
            <button type="button" className="btn-secondary" onClick={aplicarCupom} disabled={loading}>
              Aplicar
            </button>
          </div>
          {cupomErro && <span className="text-xs text-red-600 mt-1 block">{cupomErro}</span>}
          {cupomValido && (
            <span className="text-xs text-folha-700 font-bold mt-1 block">
              Cupom {cupomValido.codigo}: -{formatBRL(cupomValido.desconto / 100)}
            </span>
          )}
        </div>

        {/* Frete */}
        <div className="mt-6 p-4 border border-terra/30 rounded">
          <div className="flex items-center gap-3 mb-2">
            <label htmlFor="cep" className="font-semibold text-ink">CEP</label>
            <input
              id="cep"
              type="text"
              maxLength={9}
              placeholder="00000-000"
              value={cep}
              onChange={(e) => setCep(e.target.value)}
              onBlur={calcularFreteCep}
              className="input mt-1 flex-1"
            />
            {freteErro && <span className="text-xs text-red-600">{freteErro}</span>}
          </div>
          {frete && (
            <div className="flex justify-between text-sm text-ink-muted mt-2">
              <span>Frete ({frete.regiao}, {frete.prazoDias} dias úteis)</span>
              <span className={frete.gratis ? "text-folha-700 font-bold" : "text-ink"}>
                {frete.gratis ? "Grátis" : `R$ ${(frete.valor / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`}
              </span>
            </div>
          )}
        </div>

        <ul className="mt-4 divide-y divide-terra/30">
          <li className="flex justify-between gap-4 py-4 border-t border-terra pt-4">
            <div>
              <p className="font-semibold text-ink">Subtotal</p>
            </div>
            <span className="font-bold text-terra-800">{formatBRL(total)}</span>
          </li>
          {cupomValido && (
            <li className="flex justify-between gap-4 py-4">
              <div>
                <p className="font-semibold text-ink">Desconto cupom</p>
              </div>
              <span className="font-bold text-folha-700">-{formatBRL(cupomValido.desconto / 100)}</span>
            </li>
          )}
          {frete && !frete.gratis && (
            <li className="flex justify-between gap-4 py-4">
              <div>
                <p className="font-semibold text-ink">Frete</p>
              </div>
              <span className="font-bold text-terra-800">{formatBRL(frete.valor / 100)}</span>
            </li>
          )}
          <li className="flex justify-between gap-4 py-4 border-t border-terra pt-4 font-bold text-ink">
            <div>
              <p className="font-semibold text-ink">Total</p>
            </div>
            <span className="text-3xl">{formatBRL(totalComFrete / 100)}</span>
          </li>
        </ul>
      </section>

      {error && (
        <p role="alert" className="alert mt-6">
          {error} <Link href="/carrinho" className="font-semibold underline underline-offset-4 hover:text-folha-700">
            Voltar para a sacola
          </Link>
        </p>
      )}

      <button type="button" className="btn-primary mt-8 w-full" disabled={loading} aria-busy={loading} onClick={handleCheckout}>
        {loading ? "Abrindo o Mercado Pago..." : `Pagar R$ ${(totalComFrete / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })} com Pix ou cartão`}
      </button>
      <p className="mt-4 text-center text-sm text-ink-muted">
        Não guardamos dados do seu cartão.
        <Link href="/carrinho" className="underline underline-offset-4 hover:text-folha-700">Voltar para a sacola</Link>
      </p>
    </div>
  );
}
