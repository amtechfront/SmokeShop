import Link from "next/link";
import { ProductArt } from "@/components/ProductArt";
import { getCategory } from "@/data/categories";
import { formatBRL } from "@/lib/format";
import type { Product } from "@/types";
import { ScrollReveal } from "@/components/ScrollReveal";

export function ProductCard({ product }: { product: Product }) {
  const cat = getCategory(product.category);
  const out = product.stock === 0;
  return (
    <ScrollReveal delay={150}>
      <Link href={`/produto/${product.slug}`} className="card group flex flex-col p-4">
        {/* TODO: trocar o desenho por next/image quando houver foto real em public/products/ */}
        <div className="thumb grid aspect-square place-items-center" style={{ "--tint": cat.ink } as React.CSSProperties}>
          <ProductArt art={product.art} ink={cat.ink} className="w-[56%] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" />
        </div>
        <p className="mt-4 text-sm font-bold uppercase tracking-wide text-muted">{cat.label}</p>
        <h3 className="text-xl">{product.name}</h3>
        <p className="mt-1 text-muted">{product.unit}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="text-2xl font-extrabold">{formatBRL(product.price)}</span>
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
