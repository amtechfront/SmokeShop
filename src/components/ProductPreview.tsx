import type { Product } from "@/types";

export function ProductPreview({ product, className }: { product: Product; className?: string }) {
  return (
    <img
      src={product.image}
      alt={product.name}
      className={`w-[75%] h-[75%] object-contain transition-transform duration-500 ${className ?? ""}`}
    />
  );
}
