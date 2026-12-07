import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { SectionTitle } from "@/components/SectionTitle";
import { getProducts } from "@/lib/catalog";

async function BestSellers() {
  const products = await getProducts();
  const available = products.filter((p) => p.available);

  // 1 produto de cada categoria (4 categorias = 4 itens), mantendo a ordem das categorias
  const categorias = ["sedas", "filtros", "isqueiros", "acessorios"];
  const destaques = categorias.flatMap((cat) =>
    available.filter((p) => p.category === cat).slice(0, 1)
  );

  return (
    <section id="mais-vendidos" className="mx-auto max-w-6xl px-5 py-14 sm:px-6">
      <SectionTitle kicker="Os queridinhos" title="Mais Vendidos" align="center" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 justify-center">
        {destaques.map((p) => (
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

export { BestSellers };
export default BestSellers;
