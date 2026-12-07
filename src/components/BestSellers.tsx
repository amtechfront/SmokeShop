import { BestSellersClient } from "@/components/BestSellersClient";
import { SectionTitle } from "@/components/SectionTitle";
import { getProducts } from "@/lib/catalog";

export async function BestSellers() {
  const products = await getProducts();
  const available = products.filter((p) => p.available);

  // Exatamente 3 produtos em destaque (1 de cada categoria principal)
  const categorias = ["sedas", "filtros", "isqueiros"];
  let destaques = categorias.flatMap((cat) =>
    available.filter((p) => p.category === cat).slice(0, 1)
  );

  if (destaques.length < 3) {
    const jaIncluidos = new Set(destaques.map((p) => p.id));
    const extras = available.filter((p) => !jaIncluidos.has(p.id)).slice(0, 3 - destaques.length);
    destaques = [...destaques, ...extras];
  }

  // O id="mais-vendidos" fica só na <section> de app/page.tsx (id repetido quebra âncora e ScrollArrow)
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-5 sm:pt-6">
      <div className="mb-8 sm:mb-12">
        <SectionTitle kicker="Os queridinhos" title="Mais Vendidos" align="center" />
      </div>
      <BestSellersClient destaques={destaques} />
    </div>
  );
}

export default BestSellers;
