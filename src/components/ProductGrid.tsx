import { getProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";

export async function ProductGrid() {
  const available = await getProducts(true);
  return (
    <section id="disponiveis" className="mx-auto max-w-6xl px-5 py-20 sm:px-6 wrap">
      <h2 className="text-3xl font-extrabold sm:text-4xl mb-3">Escolha o seu produto</h2>
      <p className="mt-3 max-w-xl text-xl text-ink-muted leading-relaxed">
        Toque em um produto para ver detalhes e adicionar ao carrinho.
      </p>
      <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {available.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
