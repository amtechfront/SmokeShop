import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORIES } from "@/data/categories";
import { getProducts } from "@/lib/catalog";

export async function ProductGrid({ categoria, featured }: { categoria?: string; featured?: boolean }) {
  const filter = CATEGORIES.find((c) => c.id === categoria)?.id;
  const all = (await getProducts({ featured })).filter((p) => p.available);
  const products = filter ? all.filter((p) => p.category === filter) : all;

  return (
    <section id="produtos" className="mx-auto max-w-6xl px-5 py-14 sm:px-6">
      <h2 className="text-3xl font-extrabold sm:text-4xl">Produtos</h2>
      <nav aria-label="Filtrar por categoria" className="mt-6 flex flex-wrap gap-2">
        <Link href="/#produtos" scroll={false} className="size-btn inline-flex items-center" aria-current={!filter ? "page" : undefined}>Todos</Link>
        {CATEGORIES.map((c) => (
          <Link key={c.id} href={`/?categoria=${c.id}#produtos`} scroll={false} className="size-btn inline-flex items-center" aria-current={filter === c.id ? "page" : undefined}>
            {c.label}
          </Link>
        ))}
      </nav>
      {products.length === 0 ? (
        <p className="mt-8 text-xl text-muted">Nenhum produto por aqui no momento.</p>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 justify-center">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}
