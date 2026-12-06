import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { getProducts } from "@/lib/catalog";

export default async function BestSellers() {
  const products = (await getProducts({ featured: true })).filter((p) => p.available).slice(0, 3);

  return (
    <section id="mais-vendidos" className="mx-auto max-w-6xl px-5 py-14 sm:px-6">
      <h2 className="text-3xl sm:text-4xl">Mais Vendidos</h2>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 justify-center">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
      <div className="mt-12 text-center">
        <Link href="/produtos" className="btn-primary">
          Ver todos os produtos
        </Link>
      </div>
    </section>
  );
}
