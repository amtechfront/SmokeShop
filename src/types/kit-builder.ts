import type { ArtKey } from "@/types";

export type KitStepKey = "base" | "utensilios" | "acessorios";

export interface KitVariantOption {
  label: string;
  price?: number;
  stock?: number;
}

export interface KitCatalogProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  categorySlug: string;
  categoryName: string;
  imageUrl?: string | null;
  /** Desenho padrão do produto (o mesmo dos cards da loja) */
  art?: ArtKey;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  variants?: KitVariantOption[];
}

export interface KitConfig {
  enabled: boolean;
  tier1MinItems: number;
  tier1MinSubtotal: number;
  tier1DiscountPercent: number;

  tier2MinSubtotal: number;
  tier2DiscountPercent: number;
  tier2GiftEnabled: boolean;
  tier2GiftLabel: string;

  tier3MinSubtotal: number;
  tier3DiscountPercent: number;
  tier3FreeStateShipping: boolean;
}

export const DEFAULT_KIT_CONFIG: KitConfig = {
  enabled: true,
  tier1MinItems: 3,
  tier1MinSubtotal: 45,
  tier1DiscountPercent: 5,

  tier2MinSubtotal: 85,
  tier2DiscountPercent: 8,
  tier2GiftEnabled: true,
  tier2GiftLabel: "1 Seda King Size ou Piteira de Brinde",

  tier3MinSubtotal: 140,
  tier3DiscountPercent: 10,
  tier3FreeStateShipping: true,
};

export interface SelectedKitItem {
  key: string;
  product: KitCatalogProduct;
  selectedVariant?: string;
  unitPrice: number;
  quantity: number;
  step: KitStepKey;
}

export interface KitProgressEvaluation {
  totalItems: number;
  subtotal: number;
  unlockedTier: 0 | 1 | 2 | 3;
  discountPercent: number;
  discountAmount: number;
  finalSubtotal: number;
  hasGift: boolean;
  giftLabel: string | null;
  hasFreeStateShipping: boolean;
  progressPercent: number;
  nextStepMessage: string;
  missingAmountToNext: number;
}

export function evaluateKitProgress(
  items: SelectedKitItem[],
  config: KitConfig
): KitProgressEvaluation {
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = Number(
    items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0).toFixed(2)
  );

  const tier3Reached = subtotal >= config.tier3MinSubtotal;
  const tier2Reached = subtotal >= config.tier2MinSubtotal;
  const tier1Reached =
    totalItems >= config.tier1MinItems && subtotal >= config.tier1MinSubtotal;

  let unlockedTier: 0 | 1 | 2 | 3 = 0;
  let discountPercent = 0;
  let hasGift = false;
  let hasFreeStateShipping = false;

  if (tier3Reached) {
    unlockedTier = 3;
    discountPercent = config.tier3DiscountPercent;
    hasGift = config.tier2GiftEnabled;
    hasFreeStateShipping = config.tier3FreeStateShipping;
  } else if (tier2Reached) {
    unlockedTier = 2;
    discountPercent = config.tier2DiscountPercent;
    hasGift = config.tier2GiftEnabled;
  } else if (tier1Reached) {
    unlockedTier = 1;
    discountPercent = config.tier1DiscountPercent;
  }

  const discountAmount = Number(((subtotal * discountPercent) / 100).toFixed(2));
  const finalSubtotal = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));

  const maxRef = Math.max(config.tier3MinSubtotal, 1);
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((subtotal / maxRef) * 100))
  );

  let nextStepMessage = "";
  let missingAmountToNext = 0;

  if (unlockedTier === 0) {
    const missingMoney = Math.max(
      0,
      Number((config.tier1MinSubtotal - subtotal).toFixed(2))
    );
    const missingItems = Math.max(0, config.tier1MinItems - totalItems);
    missingAmountToNext = missingMoney;

    if (missingItems > 0 && missingMoney > 0) {
      nextStepMessage = `Faltam ${missingItems} ${missingItems === 1 ? "item" : "itens"} e R$ ${missingMoney.toFixed(2)} para liberar ${config.tier1DiscountPercent}% OFF`;
    } else if (missingItems > 0) {
      nextStepMessage = `Faltam ${missingItems} ${missingItems === 1 ? "item" : "itens"} para liberar ${config.tier1DiscountPercent}% OFF`;
    } else {
      nextStepMessage = `Faltam R$ ${missingMoney.toFixed(2)} para liberar ${config.tier1DiscountPercent}% OFF`;
    }
  } else if (unlockedTier === 1) {
    missingAmountToNext = Math.max(
      0,
      Number((config.tier2MinSubtotal - subtotal).toFixed(2))
    );
    nextStepMessage = `Faltam R$ ${missingAmountToNext.toFixed(2)} para liberar ${config.tier2DiscountPercent}% OFF${config.tier2GiftEnabled ? " + Brinde" : ""}`;
  } else if (unlockedTier === 2) {
    missingAmountToNext = Math.max(
      0,
      Number((config.tier3MinSubtotal - subtotal).toFixed(2))
    );
    nextStepMessage = `Faltam R$ ${missingAmountToNext.toFixed(2)} para liberar ${config.tier3DiscountPercent}% OFF${config.tier3FreeStateShipping ? " + Frete Grátis no Estado" : ""}`;
  } else {
    nextStepMessage = "Nível máximo liberado! Kit turbinado ao máximo.";
  }

  return {
    totalItems,
    subtotal,
    unlockedTier,
    discountPercent,
    discountAmount,
    finalSubtotal,
    hasGift,
    giftLabel: hasGift ? config.tier2GiftLabel : null,
    hasFreeStateShipping,
    progressPercent,
    nextStepMessage,
    missingAmountToNext,
  };
}
