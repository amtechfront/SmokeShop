import Link from "next/link";
import { ProductArt } from "@/components/ProductArt";
import { getCategory } from "@/data/categories";
import { formatBRL } from "@/lib/format";
import type { Product } from "@/types";
import { ScrollReveal } from "@/components/ScrollReveal";

export function ProductCard({ product, className }: { product: Product; className?: string }) {
  const cat = getCategory(product.category);
  const out = product.stock === 0;
  const linkClass = ["card group flex h-full flex-col p-4 hover-3d", className].filter(Boolean).join(" ");
  return (
    <ScrollReveal delay={150} className="h-full">
      <Link href={`/produto/${product.slug}`} className={linkClass}>
        {/* TODO: trocar o desenho por next/image quando houver foto real em public/products/ */}
        <div className="thumb dots relative grid aspect-square flex-shrink-0 place-items-center" style={{ "--tint": cat.ink } as React.CSSProperties}>
          <span className="absolute left-2 top-2 rounded-full border-2 border-ink bg-bg-soft px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
            {cat.label}
          </span>
          <ProductArt art={product.art} ink={cat.ink} className="w-[56%] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" />
        </div>
        {/* Altura mínima de 2 linhas: cards com nome curto e nome longo ficam alinhados */}
        <h3 className="mt-4 line-clamp-2 min-h-[3.125rem] text-xl leading-tight">{product.name}</h3>
        <p className="mt-1 text-muted">{product.unit}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="price-tag text-xl">{formatBRL(product.price)}</span>
          {out ? (
            <span className="badge badge-cancelado">Esgotado</span>
          ) : product.stock <= 5 ? (
            <span className="badge badge-aguardando_contato">Últimas {product.stock}</span>
          ) : (
            <span className="font-extrabold text-leaf group-hover:underline">Ver →</span>
          )}
        </div>
      </Link>
    </ScrollReveal>
  );
}

export default ProductCard;
