import Link from "next/link";
import type { Metadata } from "next";
import { ProductGrid } from "@/components/ProductGrid";
import { SectionTitle } from "@/components/SectionTitle";
import { CATEGORIES } from "@/data/categories";
import CupomModal from "@/components/CupomModal";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ categoria?: string }> }): Promise<Metadata> {
  const { categoria } = await searchParams;
  const cat = categoria ? CATEGORIES.find((c) => c.id === categoria) : undefined;
  return {
    title: cat ? `${cat.label} | Smoke Shop` : "Produtos | Smoke Shop",
    description: cat
      ? `Conheça nossa linha de ${cat.label.toLowerCase()} e artigos de tabacaria com estilo roots.`
      : "Todos os produtos da loja: sedas, filtros, isqueiros, dichavadores e mais.",
  };
}

export default async function ProdutosPage({ searchParams }: { searchParams: Promise<{ categoria?: string }> }) {
  const { categoria } = await searchParams;
  const atual = CATEGORIES.find((c) => c.id === categoria);

  return (
    <section className="mx-auto max-w-6xl px-5 py-14 sm:px-6 md:py-20">
      <SectionTitle
        as="h1"
        kicker="Catálogo"
        title={atual ? atual.label : "Todos os produtos"}
        subtitle="Escolha uma categoria ou veja tudo de uma vez."
      />
      <nav aria-label="Filtrar por categoria" className="mt-8 flex flex-wrap gap-2">
        <Link href="/produtos" scroll={false} className="size-btn inline-flex items-center" aria-current={!atual ? "page" : undefined}>
          Todos
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c.id}
            href={`/produtos?categoria=${c.id}`}
            scroll={false}
            className="size-btn inline-flex items-center"
            aria-current={atual?.id === c.id ? "page" : undefined}
          >
            {c.label}
          </Link>
        ))}
      </nav>
      <ProductGrid categoria={categoria} />
      <CupomModal />
    </section>
  );
}
