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

  return (
    <section id="promocoes" className="border-y-[3px] border-ink bg-sun/25">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 md:py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <SectionTitle kicker="Preço de cartaz" title="Promoções da semana" />
          <Link href="/produtos" className="btn-secondary">Ver todas</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 justify-center">
          {products.map((p) => {
            const cat = getCategory(p.category);
            const out = p.stock === 0;
            const off = Math.round((1 - p.pricePromo! / p.price) * 100);
            return (
              <Link key={p.id} href={`/produto/${p.slug}`} className="card group relative flex flex-col p-4">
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
                <h3 className="text-xl">{p.name}</h3>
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
    </section>
  );
}

export { PromocoesSemana };
export default PromocoesSemana;
