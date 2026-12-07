import { ProductCard } from "@/components/ProductCard";
import { CATEGORIES } from "@/data/categories";
import { getProducts } from "@/lib/catalog";

/** Só a grade de produtos: título e filtros de categoria ficam na página que usa o componente. */
export async function ProductGrid({ categoria, featured }: { categoria?: string; featured?: boolean }) {
  const filter = CATEGORIES.find((c) => c.id === categoria)?.id;
  const all = (await getProducts({ featured })).filter((p) => p.available);
  const products = filter ? all.filter((p) => p.category === filter) : all;

  if (products.length === 0) {
    return <p className="mt-8 text-xl text-muted">Nenhum produto por aqui no momento.</p>;
  }

  return (
    <div id="produtos" className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 justify-center">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
