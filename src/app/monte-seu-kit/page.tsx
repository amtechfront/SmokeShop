import type { Product } from "@/types";
import { getProducts } from "@/lib/catalog";
import { getKitConfig } from "@/lib/site-settings";
import type { KitCatalogProduct } from "@/types/kit-builder";
import KitBuilderContainer from "@/components/KitBuilderContainer";

export const dynamic = "force-dynamic";

function toKitCatalogProduct(p: Product): KitCatalogProduct {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    stock: p.stock,
    categorySlug: p.category,
    categoryName: p.category,
    imageUrl: p.image ?? undefined,
    art: p.art,
    isFeatured: p.featured,
    isBestSeller: p.featured,
    variants: (p.variants ?? []).map((v) => ({
      label: v.label,
      price: v.priceCents / 100,
      stock: v.stock,
    })),
  };
}

export default async function MonteSeuKitPage() {
  const products = (await getProducts()).map(toKitCatalogProduct);
  const config = await getKitConfig();

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-5 py-5 sm:space-y-6 sm:px-6 sm:py-8">
      <header className="card p-4 sm:p-7">
        <span className="badge" style={{ background: "var(--sun)" }}>
          Monte o seu kit
        </span>
        <h1 className="mt-2 text-2xl text-ink sm:text-5xl">
          Monte o seu kit do seu jeito
        </h1>
        <p className="mt-2 hidden max-w-2xl text-base text-muted sm:block">
          Escolha a base, adicione utensílios e acessórios sugeridos e
          acompanhe a barra subindo para destravar descontos, brinde e frete
          grátis estadual.
        </p>
      </header>

      <KitBuilderContainer products={products} config={config} />
    </div>
  );
}
