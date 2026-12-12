"use client";

import React from "react";
import {
  KitCatalogProduct,
  KitConfig,
  KitProgressEvaluation,
} from "@/types/kit-builder";

interface KitProgressBarProps {
  config: KitConfig;
  evaluation: KitProgressEvaluation;
  upsellSuggestions: KitCatalogProduct[];
  onQuickAdd: (product: KitCatalogProduct) => void;
}

const formatBRL = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function KitProgressBar({
  config,
  evaluation,
  upsellSuggestions,
  onQuickAdd,
}: KitProgressBarProps) {
  const fillColor =
    evaluation.unlockedTier === 3
      ? "var(--leaf-bright)"
      : evaluation.unlockedTier === 2
        ? "var(--sun)"
        : "var(--fire)";

  return (
    <section
      aria-label="Progresso do seu kit"
      className="card p-4 sm:p-6 space-y-3 sm:space-y-4"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="hidden sm:block">
            <span className="badge" style={{ background: "var(--sun)" }}>
              Termômetro do Kit
            </span>
          </div>
          <h2 className="text-lg sm:mt-2 sm:text-3xl text-ink">
            {evaluation.nextStepMessage}
          </h2>
        </div>

        <div className="hidden text-left sm:block sm:text-right">
          <div className="text-xs font-extrabold uppercase tracking-wider text-muted">
            Subtotal atual
          </div>
          <div className="text-xl font-extrabold text-ink">
            {formatBRL(evaluation.subtotal)}{" "}
            <span className="text-sm font-medium text-muted">
              ({evaluation.totalItems}{" "}
              {evaluation.totalItems === 1 ? "item" : "itens"})
            </span>
          </div>
        </div>
      </div>

      {/* Barra horizontal em relevo estilo cartaz roots */}
      <div
        className="relative h-5 w-full overflow-hidden sm:h-7 rounded-full border-[3px] border-ink bg-bg"
        style={{ boxShadow: "inset 0 2px 0 rgba(23, 17, 11, 0.14)" }}
      >
        <div
          className="flex h-full items-center justify-end rounded-full pr-3 transition-all duration-500 ease-out"
          style={{
            width: `${evaluation.progressPercent}%`,
            backgroundColor: fillColor,
          }}
        >
          {evaluation.progressPercent >= 14 && (
            <span className="text-xs font-extrabold text-ink">
              {evaluation.progressPercent}%
            </span>
          )}
        </div>
      </div>

      {/* Marcos */}
      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 md:grid md:grid-cols-3 md:overflow-visible md:pb-0">
        <div
          className="min-w-[78%] shrink-0 snap-start rounded-[14px] border-[3px] border-ink p-3.5 md:min-w-0"
          style={{
            background:
              evaluation.unlockedTier >= 1
                ? "rgba(47, 158, 79, 0.16)"
                : "var(--bg)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase text-ink">
              1. {config.tier1MinItems} itens + {formatBRL(config.tier1MinSubtotal)}
            </span>
            <span
              className={
                evaluation.unlockedTier >= 1 ? "badge badge-pago" : "badge"
              }
            >
              {evaluation.unlockedTier >= 1 ? "Ativo" : "Bloqueado"}
            </span>
          </div>
          <p className="mt-1.5 text-sm font-medium text-ink">
            <strong>{config.tier1DiscountPercent}% de desconto</strong> no kit
          </p>
        </div>

        <div
          className="min-w-[78%] shrink-0 snap-start rounded-[14px] border-[3px] border-ink p-3.5 md:min-w-0"
          style={{
            background:
              evaluation.unlockedTier >= 2
                ? "rgba(242, 183, 5, 0.28)"
                : "var(--bg)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase text-ink">
              2. A partir de {formatBRL(config.tier2MinSubtotal)}
            </span>
            <span
              className={
                evaluation.unlockedTier >= 2 ? "badge badge-pago" : "badge"
              }
            >
              {evaluation.unlockedTier >= 2 ? "Ativo" : "Bloqueado"}
            </span>
          </div>
          <p className="mt-1.5 text-sm font-medium text-ink">
            <strong>{config.tier2DiscountPercent}% OFF</strong>
            {config.tier2GiftEnabled ? ` + ${config.tier2GiftLabel}` : ""}
          </p>
        </div>

        <div
          className="min-w-[78%] shrink-0 snap-start rounded-[14px] border-[3px] border-ink p-3.5 md:min-w-0"
          style={{
            background:
              evaluation.unlockedTier >= 3
                ? "rgba(47, 158, 79, 0.22)"
                : "var(--bg)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase text-ink">
              3. A partir de {formatBRL(config.tier3MinSubtotal)}
            </span>
            <span
              className={
                evaluation.unlockedTier >= 3 ? "badge badge-pago" : "badge"
              }
            >
              {evaluation.unlockedTier >= 3 ? "Ativo" : "Bloqueado"}
            </span>
          </div>
          <p className="mt-1.5 text-sm font-medium text-ink">
            <strong>{config.tier3DiscountPercent}% OFF</strong>
            {config.tier3FreeStateShipping ? " + Frete grátis no estado" : ""}
          </p>
        </div>
      </div>

      {/* Sugestões rápidas quando falta pouco */}
      {evaluation.unlockedTier < 3 &&
        evaluation.missingAmountToNext > 0 &&
        evaluation.missingAmountToNext <= 25 &&
        upsellSuggestions.length > 0 && (
          <div className="border-t-2 border-dashed border-ink/25 pt-3">
            <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-muted">
              Falta pouco — complete com um clique:
            </p>
            <div className="flex flex-wrap gap-2">
              {upsellSuggestions.slice(0, 2).map((suggestion) => (
                <button
                  key={suggestion.id}
                  type="button"
                  onClick={() => onQuickAdd(suggestion)}
                  className="btn-secondary !min-h-11 !px-4 !py-2 text-sm"
                >
                  + {suggestion.name} ({formatBRL(suggestion.price)})
                </button>
              ))}
            </div>
          </div>
        )}
    </section>
  );
}
