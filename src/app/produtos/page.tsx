import Link from "next/link";
import { ProductGrid } from "@/components/ProductGrid";
import { CATEGORIES } from "@/data/categories";
import CupomModal from "@/components/CupomModal";

export default async function ProdutosPage({ searchParams }: { searchParams: Promise<{ categoria?: string }> }) {
  const { categoria } = await searchParams;

  return (
    <section className="mx-auto max-w-6xl px-5 py-14 sm:px-6 md:py-20">
      <nav aria-label="Filtrar por categoria" className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/produtos"
          scroll={false}
          className={`size-btn inline-flex items-center ${!categoria ? "font-bold text-terra-800" : ""}`}
          aria-current={!categoria ? "page" : undefined}
        >
          Todos
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c.id}
            href={`/produtos?categoria=${c.id}`}
            scroll={false}
            className={`size-btn inline-flex items-center ${categoria === c.id ? "font-bold text-terra-800" : ""}`}
            aria-current={categoria === c.id ? "page" : undefined}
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
