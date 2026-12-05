import Link from "next/link";
import type { Product } from "@/types";
import { formatBRL } from "@/lib/format";

export function ProductCard({ product }: { product: Product }) {
  const inStock = product.variants.filter((v) => v.stock > 0).map((v) => v.size);
  return (
    <Link href={`/produto/${product.slug}`} className="hud group flex flex-col p-5 transition-all duration-200 var(--ease-out)">
      <div className="grid aspect-square place-items-center rounded bg-[radial-gradient(circle_at_50%_40%,rgba(62,39,35,0.12),transparent_70%)] mb-4">
        <img
          src={product.image}
          alt={product.name}
          className="w-[75%] h-[75%] object-contain transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <h3 className="text-sm font-bold mb-1">{product.name}</h3>
      <p className="mt-1 text-xs text-ink-muted">{inStock.length ? `Tamanhos: ${inStock.join(", ")}` : "Esgotado por enquanto"}</p>
      <div className="mt-auto pt-4 flex items-center justify-between gap-3">
        <span className="text-2xl font-bold text-terra-800">{formatBRL(product.price)}</span>
        <span className="font-semibold text-folha-700 group-hover:underline underline-offset-4">Ver produto →</span>
      </div>
    </Link>
  );
}
