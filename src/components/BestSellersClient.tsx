"use client";

import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/types";

interface BestSellersClientProps {
  destaques: Product[];
}

export function BestSellersClient({ destaques }: BestSellersClientProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {destaques.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export default BestSellersClient;
