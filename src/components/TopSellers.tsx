import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { getProducts } from "@/lib/catalog";

export async function TopSellers() {
  const products = (await getProducts({ featured: true })).slice(0, 3);

  return (
    <section id="mais-vendidos" className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20">
      <h2 className="text-3xl font-extrabold text-center mb-12">Mais vendidos</h2>
      <div className="grid gap-6 sm:grid-cols-3 lg:grid-cols-3">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
      <div className="mt-8 text-center">
        <Link href="/produtos" className="btn-secondary">
          Ver todos os produtos
        </Link>
      </div>
    </section>
  );
}
