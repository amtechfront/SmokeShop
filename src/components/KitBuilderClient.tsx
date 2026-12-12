"use client";

import React, { useMemo, useState } from "react";
import KitProgressBar from "@/components/KitProgressBar";
import { ProductArt } from "@/components/ProductArt";
import { getCategory } from "@/data/categories";
import KitCheckout from "@/components/KitCheckout";
import {
  evaluateKitProgress,
  KitCatalogProduct,
  KitConfig,
  KitStepKey,
  SelectedKitItem,
} from "@/types/kit-builder";

interface KitBuilderClientProps {
  products: KitCatalogProduct[];
  config: KitConfig;
  onAddKitToCart?: (
    items: SelectedKitItem[],
    summary: ReturnType<typeof evaluateKitProgress>
  ) => void;
}

const STEPS: { key: KitStepKey; title: string; subtitle: string }[] = [
  {
    key: "base",
    title: "1. Escolha a Base",
    subtitle: "Sedas, papéis, kits iniciais ou o item principal da sessão.",
  },
  {
    key: "utensilios",
    title: "2. Utensílios Sugeridos",
    subtitle: "Dichavadores, piteiras, filtros, cuias e bandejas.",
  },
  {
    key: "acessorios",
    title: "3. Acessórios & Extras",
    subtitle: "Isqueiros, cinzeiros, cases e complementos para fechar o kit.",
  },
];

const formatBRL = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function classifyProductStep(product: KitCatalogProduct): KitStepKey {
  const text =
    `${product.categorySlug} ${product.categoryName} ${product.name}`.toLowerCase();
  if (
    text.includes("seda") ||
    text.includes("papel") ||
    text.includes("blunt") ||
    text.includes("base") ||
    text.includes("kit")
  ) {
    return "base";
  }
  if (
    text.includes("dichav") ||
    text.includes("piteira") ||
    text.includes("filtro") ||
    text.includes("cuia") ||
    text.includes("bandeja") ||
    text.includes("tesoura")
  ) {
    return "utensilios";
  }
  return "acessorios";
}

export default function KitBuilderClient({
  products,
  config,
  onAddKitToCart,
}: KitBuilderClientProps) {
  const [activeStep, setActiveStep] = useState<KitStepKey>("base");
  const [selectedItems, setSelectedItems] = useState<SelectedKitItem[]>([]);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>(
    {}
  );
  const [addedFeedback, setAddedFeedback] = useState<string | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [resumoAberto, setResumoAberto] = useState(false);

  const evaluation = useMemo(
    () => evaluateKitProgress(selectedItems, config),
    [selectedItems, config]
  );

  const suggestedIds = useMemo(() => {
    const ids = new Set<string>();
    const hasBase = selectedItems.some(
      (i) => classifyProductStep(i.product) === "base"
    );
    const hasUtensil = selectedItems.some(
      (i) => classifyProductStep(i.product) === "utensilios"
    );

    for (const p of products) {
      const step = classifyProductStep(p);
      if (hasBase && !hasUtensil && step === "utensilios") {
        ids.add(p.id);
      } else if ((hasBase || hasUtensil) && step === "acessorios") {
        ids.add(p.id);
      } else if (p.isBestSeller || p.isFeatured) {
        ids.add(p.id);
      }
    }
    return ids;
  }, [products, selectedItems]);

  const stepProducts = useMemo(() => {
    const available = products.filter((p) => p.stock > 0);
    const matching = available.filter(
      (p) => classifyProductStep(p) === activeStep
    );
    const pool = matching.length > 0 ? matching : available;

    return [...pool].sort((a, b) => {
      const aSug = suggestedIds.has(a.id) ? 1 : 0;
      const bSug = suggestedIds.has(b.id) ? 1 : 0;
      return bSug - aSug;
    });
  }, [products, activeStep, suggestedIds]);

  const upsellSuggestions = useMemo(() => {
    return products
      .filter((p) => p.stock > 0)
      .sort((a, b) => a.price - b.price)
      .slice(0, 3);
  }, [products]);

  const handleAddProduct = (
    product: KitCatalogProduct,
    step: KitStepKey = activeStep
  ) => {
    setAddedFeedback(null);
    const chosenVariant =
      selectedVariants[product.id] ?? product.variants?.[0]?.label ?? undefined;
    const variantObj = product.variants?.find((v) => v.label === chosenVariant);
    const unitPrice = variantObj?.price ?? product.price;
    const maxStock = variantObj?.stock ?? product.stock;

    if (maxStock <= 0) return;

    const itemKey = `${product.id}::${chosenVariant || "default"}`;

    setSelectedItems((prev) => {
      const existing = prev.find((item) => item.key === itemKey);
      if (existing) {
        if (existing.quantity >= maxStock) return prev;
        return prev.map((item) =>
          item.key === itemKey ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key: itemKey,
          product,
          selectedVariant: chosenVariant,
          unitPrice,
          quantity: 1,
          step,
        },
      ];
    });
  };

  const handleUpdateQty = (itemKey: string, delta: number) => {
    setSelectedItems((prev) =>
      prev
        .map((item) => {
          if (item.key !== itemKey) return item;
          const variantObj = item.product.variants?.find(
            (v) => v.label === item.selectedVariant
          );
          const maxStock = variantObj?.stock ?? item.product.stock;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          return { ...item, quantity: Math.min(nextQty, maxStock) };
        })
        .filter((item): item is SelectedKitItem => item !== null)
    );
  };

  const handleConfirmKit = () => {
    if (selectedItems.length === 0) return;
    setAddedFeedback(null);
    setCheckoutOpen(true);
  };

  const handleKitFinish = (resumo: {
    items: SelectedKitItem[];
    subtotalCents: number;
    descontoCents: number;
    freteCents: number;
    totalCents: number;
  }) => {
    setCheckoutOpen(false);
    setAddedFeedback(
      `Kit adicionado à sacola! Revise o pedido e pague no checkout.`,
    );
    if (onAddKitToCart) {
      onAddKitToCart(resumo.items, evaluation);
    }
  };

  if (!config.enabled) {
    return (
      <div className="card p-6 text-ink">
        <p className="font-bold">
          A montagem personalizada de kit está temporariamente pausada.
        </p>
      </div>
    );
  }

  if (checkoutOpen) {
    return (
      <KitCheckout
        items={selectedItems}
        config={config}
        onFinish={handleKitFinish}
      />
    );
  }

  return (
    <div className={`space-y-4 sm:space-y-6 ${selectedItems.length > 0 ? "pb-24 lg:pb-0" : ""}`}>
      <KitProgressBar
        config={config}
        evaluation={evaluation}
        upsellSuggestions={upsellSuggestions}
        onQuickAdd={(prod) => handleAddProduct(prod, classifyProductStep(prod))}
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        {/* Coluna de seleção por etapas */}
        <div className="space-y-4 lg:col-span-2">
          <div className="-mx-5 flex snap-x gap-2 overflow-x-auto px-5 pb-2 pt-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:px-0 sm:pb-0 sm:pt-0">
            {STEPS.map((st) => {
              const isSelected = activeStep === st.key;
              return (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => setActiveStep(st.key)}
                  className="card max-sm:!rounded-[16px] min-h-11 shrink-0 cursor-pointer snap-start whitespace-nowrap px-4 py-2.5 text-left sm:whitespace-normal sm:p-3.5"
                  style={{
                    background: isSelected ? "var(--sun)" : "var(--bg-soft)",
                    boxShadow: isSelected
                      ? "6px 6px 0 var(--ink)"
                      : "4px 4px 0 var(--ink)",
                  }}
                >
                  <div className="text-sm font-extrabold text-ink">{st.title}</div>
                  <div className="hidden sm:block">
                    <div className="mt-1 line-clamp-2 text-xs text-muted">
                      {st.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {stepProducts.length === 0 ? (
            <div className="card p-6 text-center text-muted">
              Nenhum produto disponível nesta etapa no momento.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {stepProducts.map((product) => {
                const isSuggested = suggestedIds.has(product.id);
                const variants = product.variants ?? [];
                const currentVariant =
                  selectedVariants[product.id] ?? variants[0]?.label;

                return (
                  <article
                    key={product.id}
                    className="card flex flex-col justify-between gap-2 p-2.5 sm:gap-3 sm:p-4"
                  >
                    <div>
                      <div className="mb-1 flex items-center justify-between gap-2 sm:mb-2">
                        <span className="hidden text-xs font-extrabold uppercase text-muted sm:inline">
                          {product.categoryName}
                        </span>
                        {isSuggested && (
                          <span className="badge badge-pago text-xs">
                            <span className="sm:hidden">Sugerido</span>
                            <span className="hidden sm:inline">Sugerido para o seu kit</span>
                          </span>
                        )}
                      </div>

                      <div
                        className="thumb dots mb-2 grid aspect-[5/4] place-items-center sm:mb-3 sm:aspect-square"
                        style={{ "--tint": getCategory(product.categorySlug).ink } as React.CSSProperties}
                      >
                        <ProductArt
                          art={product.art ?? "seda"}
                          ink={getCategory(product.categorySlug).ink}
                          label={product.name}
                          className="w-[52%]"
                        />
                      </div>

                      <h3 className="line-clamp-2 text-sm leading-tight text-ink sm:text-lg">{product.name}</h3>
                      <p className="mt-1 text-base font-extrabold text-ink sm:text-lg">
                        {formatBRL(product.price)}
                      </p>
                      <p className="mt-0.5 hidden text-xs text-muted sm:block">
                        Em estoque: {product.stock}
                      </p>

                      {variants.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {variants.map((v) => (
                            <button
                              key={v.label}
                              type="button"
                              aria-pressed={currentVariant === v.label}
                              onClick={() =>
                                setSelectedVariants((prev) => ({
                                  ...prev,
                                  [product.id]: v.label,
                                }))
                              }
                              className="size-btn max-sm:!min-h-9 max-sm:!px-3 max-sm:!py-1 text-xs"
                            >
                              {v.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAddProduct(product)}
                      className="btn-primary w-full max-sm:!min-h-11 max-sm:!px-2 text-sm sm:text-base"
                    >
                      <span className="sm:hidden">Adicionar</span>
                      <span className="hidden sm:inline">Adicionar ao kit</span>
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Resumo do Kit */}
        {resumoAberto && (
          <button
            type="button"
            aria-label="Fechar resumo do kit"
            onClick={() => setResumoAberto(false)}
            className="fixed inset-0 z-30 bg-ink/50 lg:hidden"
          />
        )}
        <aside
          id="resumo-kit"
          className={`card space-y-4 p-5 ${
            resumoAberto
              ? "max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-40 max-lg:max-h-[85svh] max-lg:overflow-y-auto max-lg:!rounded-b-none"
              : "max-lg:hidden"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-2xl text-ink">Resumo do seu kit</h3>
            <button
              type="button"
              onClick={() => setResumoAberto(false)}
              className="btn-secondary !min-h-11 !px-4 !py-1 text-sm lg:hidden"
            >
              Fechar
            </button>
          </div>

          {selectedItems.length === 0 ? (
            <p className="text-sm text-muted">
              Nenhum item selecionado ainda. Escolha uma base, utensílio ou
              acessório para começar.
            </p>
          ) : (
            <ul className="divide-y-2 divide-ink/15">
              {selectedItems.map((item) => (
                <li
                  key={item.key}
                  className="flex items-center justify-between gap-2 py-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-extrabold text-ink">
                      {item.product.name}
                    </div>
                    {item.selectedVariant && (
                      <div className="text-xs text-muted">
                        Opção: {item.selectedVariant}
                      </div>
                    )}
                    <div className="text-xs font-bold text-ink">
                      {formatBRL(item.unitPrice * item.quantity)}
                    </div>
                  </div>

                  <div className="stepper shrink-0">
                    <button
                      type="button"
                      aria-label={`Diminuir quantidade de ${item.product.name}`}
                      onClick={() => handleUpdateQty(item.key, -1)}
                    >
                      −
                    </button>
                    <output>{item.quantity}</output>
                    <button
                      type="button"
                      aria-label={`Aumentar quantidade de ${item.product.name}`}
                      onClick={() => handleUpdateQty(item.key, 1)}
                    >
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="space-y-2 border-t-[3px] border-ink pt-3 text-sm text-ink">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-bold">{formatBRL(evaluation.subtotal)}</span>
            </div>

            {evaluation.discountPercent > 0 && (
              <div className="flex justify-between font-extrabold text-leaf">
                <span>Desconto do kit ({evaluation.discountPercent}%)</span>
                <span>-{formatBRL(evaluation.discountAmount)}</span>
              </div>
            )}

            {evaluation.hasGift && evaluation.giftLabel && (
              <div className="alert alert-ok !py-2 !px-3 text-xs font-bold">
                Brinde incluso: {evaluation.giftLabel}
              </div>
            )}

            {evaluation.hasFreeStateShipping && (
              <div className="alert alert-ok !py-2 !px-3 text-xs font-bold">
                Frete grátis no estado liberado
              </div>
            )}

            <div className="flex justify-between border-t-2 border-ink/20 pt-2 text-base font-extrabold">
              <span>Total estimado do kit</span>
              <span>{formatBRL(evaluation.finalSubtotal)}</span>
            </div>
          </div>

          <p className="text-xs text-muted">
            O benefício do kit não acumula com cupons promocionais extras no
            checkout; prevalece a vantagem configurada.
          </p>

          <button
            type="button"
            disabled={selectedItems.length === 0}
            onClick={handleConfirmKit}
            className="btn-primary w-full"
          >
            Adicionar kit à sacola
          </button>

          {addedFeedback && (
            <p className="alert alert-ok text-xs font-bold">{addedFeedback}</p>
          )}
        </aside>
      </div>

      {/* Barra fixa no celular: resumo rápido do kit sem precisar rolar até o fim */}
      {selectedItems.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t-[3px] border-ink bg-bg px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div className="min-w-0 text-ink">
              <div className="text-xs font-extrabold uppercase text-muted">
                Seu kit · {evaluation.totalItems} {evaluation.totalItems === 1 ? "item" : "itens"}
              </div>
              <div className="text-lg font-extrabold">
                {formatBRL(evaluation.finalSubtotal)}
              </div>
            </div>
            <button
              type="button"
              aria-expanded={resumoAberto}
              aria-controls="resumo-kit"
              onClick={() => setResumoAberto(true)}
              className="btn-primary !min-h-12 shrink-0 !px-5"
            >
              Ver kit
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
