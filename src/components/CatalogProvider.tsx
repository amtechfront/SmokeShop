"use client";

import { createContext, useContext, useMemo } from "react";
import type { Product } from "@/types";

interface CatalogContextType {
  products: Product[];
  getProduct: (id: string) => Product | undefined;
}

const CatalogContext = createContext<CatalogContextType | undefined>(undefined);

export function CatalogProvider({
  products,
  children,
}: {
  products: Product[];
  children: React.ReactNode;
}) {
  const value = useMemo<CatalogContextType>(
    () => ({
      products,
      getProduct: (id) => products.find((p) => p.id === id),
    }),
    [products]
  );
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog deve ser usado dentro de um CatalogProvider");
  return ctx;
}
