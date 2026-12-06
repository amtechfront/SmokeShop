import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { getProducts } from "@/lib/catalog";

async function BestSellers() {
  const products = await getProducts();
  const available = products.filter((p) => p.available);

  // 1 produto de cada categoria (4 categorias = 4 itens), mantendo a ordem das categorias
  const categorias = ["sedas", "filtros", "isqueiros", "acessorios"];
  let destaques = categorias.flatMap((cat) =>
    available.filter((p) => p.category === cat).slice(0, 1)
  );

  // Fallback: se alguma categoria não teve produto disponível, completa com outros produtos disponíveis
  if (destaques.length < 4) {
    const jaIncluidos = new Set(destaques.map((p) => p.id));
    const extras = available.filter((p) => !jaIncluidos.has(p.id)).slice(0, 4 - destaques.length);
    destaques = [...destaques, ...extras];
  }

  return (
    <section id="mais-vendidos" className="mx-auto max-w-6xl px-5 pt-4 sm:pt-6 pb-14 sm:pb-20">
      <h2 className="text-3xl sm:text-4xl text-center">Mais Vendidos</h2>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 justify-center">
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
