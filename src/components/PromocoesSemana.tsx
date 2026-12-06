import Link from "next/link";
import { ProductArt } from "@/components/ProductArt";
import { getCategory } from "@/data/categories";
import { getProducts } from "@/lib/catalog";
import { formatBRL } from "@/lib/format";
import type { Product } from "@/types";
import { ScrollReveal } from "@/components/ScrollReveal";

export default async function PromocoesSemana() {
  const products = (await getProducts())
    .filter((p) => p.available && p.pricePromo && p.pricePromo < p.price)
    .slice(0, 4);

  if (products.length === 0) return null;

  return (
    <ScrollReveal delay={800} className="reveal-delay-3">
      <section id="promocoes" className="mx-auto max-w-6xl px-5 py-14 sm:px-6 md:py-20 border-t-[3px] border-ink">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl sm:text-4xl font-extrabold">Promoções da semana</h2>
          <Link href="/produtos" className="btn-secondary">Ver todas</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 justify-center">
          {products.map((p) => {
            const cat = getCategory(p.category);
            const out = p.stock === 0;
            return (
              <Link key={p.id} href={`/produto/${p.slug}`} className="card group flex flex-col p-4">
                <div className="thumb grid aspect-square place-items-center" style={{ "--tint": cat.ink } as React.CSSProperties}>
                  <ProductArt art={p.art} ink={cat.ink} className="w-[56%] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" />
                </div>
                <p className="mt-4 text-sm font-bold uppercase tracking-wide text-muted">{cat.label}</p>
                <h3 className="text-xl">{p.name}</h3>
                <p className="mt-1 text-muted">{p.unit}</p>
                <div className="mt-auto flex items-center gap-3 pt-4">
                  <span className="line-through text-muted">{formatBRL(p.price)}</span>
                  <span className="text-2xl font-extrabold text-rose-600">{formatBRL(p.pricePromo!)}</span>
                  {out ? (
                    <span className="badge badge-cancelado">Esgotado</span>
                  ) : p.stock <= 5 ? (
                    <span className="badge badge-aguardando_contato">Últimas {p.stock}</span>
                  ) : (
                    <span className="font-extrabold text-leaf group-hover:underline">Ver →</span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </ScrollReveal>
  );
}
