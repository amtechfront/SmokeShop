"use client";

import React, { useMemo, useState } from "react";
import { calcularFrete, type FreteRegiao } from "@/lib/frete";
import { evaluateKitProgress, type KitConfig, type SelectedKitItem } from "@/types/kit-builder";

const formatBRL = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const REGIAO_LABEL: Record<FreteRegiao, string> = {
  sudeste: "Sudeste",
  sul: "Sul",
  "centro-oeste": "Centro-Oeste",
  nordeste: "Nordeste",
  norte: "Norte",
};

// CEP da loja (origem) — usado para definir o que é "no estado" no frete grátis do Marco 3.
// São Paulo (faixa 0xxxxxxx–1xxxxxxx). Ajuste conforme a UF real da loja.
const CEP_ORIGEM = "0000000";
const ehCepDoEstado = (cepNumerico: string) => {
  const origem = Number(CEP_ORIGEM.slice(0, 1)); // 0 = SP
  const destino = Number(cepNumerico.slice(0, 1));
  return origem === destino;
};

interface KitCheckoutProps {
  items: SelectedKitItem[];
  config: KitConfig;
  onFinish: (resumo: {
    items: SelectedKitItem[];
    subtotalCents: number;
    descontoCents: number;
    freteCents: number;
    totalCents: number;
  }) => void;
}

export default function KitCheckout({ items, config, onFinish }: KitCheckoutProps) {
  const [cep, setCep] = useState("");
  const [frete, setFrete] = useState<{
    regiao: FreteRegiao;
    valorCents: number;
    prazoDias: number;
    gratis: boolean;
  } | null>(null);
  const [erroCep, setErroCep] = useState("");

  const evaluation = useMemo(() => evaluateKitProgress(items, config), [items, config]);
  const subtotalCents = Math.round(evaluation.subtotal * 100);
  const descontoCents = Math.round(evaluation.discountAmount * 100);

  const cepNumerico = (c: string) => c.replace(/\D/g, "");

  const freteGratisEstado =
    config.tier3FreeStateShipping && evaluation.unlockedTier === 3 && ehCepDoEstado(cep);

  const freteCents = freteGratisEstado ? 0 : frete ? frete.valorCents : 0;
  const totalCents = Math.max(0, subtotalCents - descontoCents + freteCents);

  const handleCalcularFrete = () => {
    const num = cepNumerico(cep);
    if (num.length !== 8) {
      setErroCep("CEP inválido. Informe 8 dígitos.");
      setFrete(null);
      return;
    }
    const resultado = calcularFrete(cep, subtotalCents);
    if ("erro" in resultado) {
      setErroCep(resultado.erro);
      setFrete(null);
      return;
    }
    setErroCep("");
    setFrete(resultado);
  };

  const handleAdicionarCarrinho = () => {
    onFinish({
      items,
      subtotalCents,
      descontoCents,
      freteCents,
      totalCents,
    });
  };

  return (
    <section className="card p-5 sm:p-6 space-y-5 text-ink">
      <div className="flex items-center gap-3">
        <span className="badge" style={{ background: "var(--sun)" }}>
          Fechamento do kit
        </span>
        <h2 className="text-2xl font-extrabold">Confira antes de finalizar</h2>
      </div>

      {/* CEP e frete */}
      <div className="space-y-3">
        <label className="text-xs font-extrabold uppercase text-muted block mb-1">
          CEP para entrega
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            maxLength={9}
            value={cep}
            onChange={(e) => setCep(e.target.value.replace(/(\d{5})(\d)/, "$1-$2").slice(0, 9))}
            placeholder="00000-000"
            className="input flex-1"
          />
          <button type="button" onClick={handleCalcularFrete} className="btn-secondary !px-4">
            Calcular
          </button>
        </div>
        {erroCep && <p className="text-xs text-rose-600">{erroCep}</p>}
        {frete && (
          <div className={`alert ${freteGratisEstado ? "alert-ok" : "alert"} text-sm`}>
            {freteGratisEstado
              ? `Frete grátis no estado — Marco 3 ativo (${REGIAO_LABEL[frete.regiao]})`
              : `Frete para ${REGIAO_LABEL[frete.regiao]} · R$ ${(frete.valorCents / 100).toFixed(2)} · ${frete.prazoDias} dias úteis`}
          </div>
        )}
      </div>

      {/* Resumo financeiro */}
      <div className="space-y-2 border-[3px] border-ink bg-bg p-4">
        <div className="flex justify-between text-sm text-ink">
          <span>Subtotal do kit</span>
          <span className="font-bold">{formatBRL(evaluation.subtotal)}</span>
        </div>
        {evaluation.discountPercent > 0 && (
          <div className="flex justify-between font-extrabold text-leaf text-sm">
            <span>Desconto do kit ({evaluation.discountPercent}%)</span>
            <span>-{formatBRL(evaluation.discountAmount)}</span>
          </div>
        )}
        <div className="flex justify-between text-sm text-ink">
          <span>{freteGratisEstado ? "Frete (Marco 3 — grátis no estado)" : "Frete"}</span>
          <span className="font-bold">{freteGratisEstado ? "Grátis" : formatBRL(freteCents / 100)}</span>
        </div>
        <div className="flex justify-between border-t-2 border-ink/20 pt-2 text-base font-extrabold">
          <span>Total</span>
          <span>{formatBRL(totalCents / 100)}</span>
        </div>
      </div>

      <p className="text-sm text-muted text-center">
        Ao continuar, os itens do kit são adicionados à sua sacola. Você revisa o pedido
        e paga com Pix ou cartão no Mercado Pago na próxima etapa.
      </p>

      <button
        type="button"
        onClick={handleAdicionarCarrinho}
        className="btn-primary w-full"
      >
        Adicionar kit à sacola e ir para o checkout
      </button>
    </section>
  );
}
