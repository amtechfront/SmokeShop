import Link from "next/link";
import { ProductArt } from "@/components/ProductArt";
import { SectionTitle } from "@/components/SectionTitle";
import { getCategory } from "@/data/categories";
import { formatBRL } from "@/lib/format";
import type { Product } from "@/types";

interface PromocoesSemanaProps {
  products: Product[];
}

async function PromocoesSemana({ products }: PromocoesSemanaProps) {
  if (products.length === 0) return null;

  // O id="promocoes" fica só na <section> de app/page.tsx
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 sm:px-6 sm:py-8">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <SectionTitle kicker="Preço de cartaz" title="Promoções da semana" />
        <Link href="/produtos" className="btn-secondary">Ver todas</Link>
      </div>
      <div className="grid justify-center gap-6 sm:gap-8 md:grid-cols-3">
        {products.map((p) => {
          const cat = getCategory(p.category);
          const out = p.stock === 0;
          const off = Math.round((1 - p.pricePromo! / p.price) * 100);
          return (
            <Link key={p.id} href={`/produto/${p.slug}`} className="card group relative flex flex-col p-4 hover-3d">
              <span className="sticker absolute -right-3 -top-4 z-10 size-16 text-sm" aria-label={`${off}% de desconto`}>
                <span>
                  -{off}%
                  <span className="block text-[10px] uppercase tracking-wider">oferta</span>
                </span>
              </span>
              <div className="thumb dots grid aspect-square place-items-center" style={{ "--tint": cat.ink } as React.CSSProperties}>
                <ProductArt art={p.art} ink={cat.ink} className="w-[56%] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" />
              </div>
              <p className="mt-4 text-sm font-bold uppercase tracking-wide text-muted">{cat.label}</p>
              <h3 className="line-clamp-2 min-h-[3.125rem] text-xl leading-tight">{p.name}</h3>
              <p className="mt-1 text-muted">{p.unit}</p>
              <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 pt-4">
                <span className="line-through text-muted">{formatBRL(p.price)}</span>
                <span className="price-tag text-xl">{formatBRL(p.pricePromo!)}</span>
                {out ? (
                  <span className="badge badge-cancelado">Esgotado</span>
                ) : p.stock <= 5 ? (
                  <span className="badge badge-aguardando_contato">Últimas {p.stock}</span>
                ) : null}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export { PromocoesSemana };
export default PromocoesSemana;
