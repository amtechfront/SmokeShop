"use client";

import { useMemo } from "react";
import type { Product } from "@/types";
import type { KitCatalogProduct, KitConfig, SelectedKitItem } from "@/types/kit-builder";
import { evaluateKitProgress } from "@/types/kit-builder";
import KitBuilderClient from "@/components/KitBuilderClient";
import { useCart } from "@/components/CartProvider";

const CATEGORY_NAME: Record<string, string> = {
  sedas: "Sedas",
  filtros: "Filtros",
  isqueiros: "Isqueiros",
  acessorios: "Acessórios",
};

function toKitCatalogProduct(p: Product): KitCatalogProduct {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    stock: p.stock,
    categorySlug: p.category,
    categoryName: CATEGORY_NAME[p.category] ?? p.category,
    imageUrl: p.image ?? undefined,
    art: p.art,
    isFeatured: p.featured,
    isBestSeller: p.featured,
    variants: (p.variants ?? []).map((v) => ({
      label: v.label,
      price: v.priceCents / 100,
      stock: v.stock,
    })),
  };
}

interface KitBuilderContainerProps {
  products: KitCatalogProduct[];
  config: KitConfig;
}

function KitBuilderContainer({ products, config }: KitBuilderContainerProps) {
  const { addItem } = useCart();

  const handleAddKitToCart = useMemo(
    () => (items: SelectedKitItem[], summary: ReturnType<typeof evaluateKitProgress>) => {
      // Adiciona cada item ao carrinho respeitando variação e estoque real.
      items.forEach((item) => {
        const product: Product = {
          id: item.product.id,
          slug: item.product.slug,
          name: item.product.name,
          category: item.product.categorySlug as Product["category"],
          description: "",
          unit: "un",
          price: item.unitPrice,
          pricePromo: undefined,
          sku: "",
          stock: item.product.stock,
          art: item.product.art ?? "seda",
          image: item.product.imageUrl ?? "",
          images: [],
          variants: [],
          available: item.product.stock > 0,
          featured: item.product.isFeatured ?? false,
        };
        addItem(product, item.quantity);
      });

      // Regra do kit: o benefício de desconto/brinde/frete do kit prevalece
      // sobre cupons promocionais extras no checkout. A não-acumulação é
      // aplicada no fechamento do pedido; aqui registramos a intenção.
      // eslint-disable-next-line no-console
      console.debug(
        "[kit] adicionado ao carrinho",
        items.length,
        "itens · desconto",
        summary.discountPercent,
        "% · brinde",
        summary.hasGift,
        "· frete grátis estadual",
        summary.hasFreeStateShipping,
      );
    },
    [addItem],
  );

  return (
    <KitBuilderClient
      products={products}
      config={config}
      onAddKitToCart={handleAddKitToCart}
    />
  );
}

export { KitBuilderContainer };
export default KitBuilderContainer;
