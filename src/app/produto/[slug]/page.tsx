import { notFound } from "next/navigation";
import Link from "next/link";
import { getProductBySlug } from "@/lib/catalog";
import { ProductPreview } from "@/components/ProductPreview";
import { formatBRL } from "@/lib/format";
import { AddToCartButton } from "@/components/AddToCartButton";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-5xl px-5 py-12 sm:px-6 md:py-16 wrap">
      <Link href="/" className="text-ink-muted hover:text-folha-700 transition-colors">← Voltar para a loja</Link>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1fr]">
        <div className="hud p-8 flex flex-col items-center justify-center">
          <ProductPreview product={product} className="w-48 h-48 mb-4" />
          <p className="text-sm text-ink-muted leading-relaxed">{product.description}</p>
        </div>
        <div className="space-y-5">
          <h1 className="text-4xl font-extrabold">{product.name}</h1>
          <p className="text-2xl font-bold text-terra-800">{formatBRL(product.price)}</p>
          <div>
            <label className="block text-sm font-semibold mb-2 text-ink">Tamanho</label>
            <div className="flex gap-3">
              {product.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  className={`px-4 py-2 border rounded text-sm font-medium transition-all duration-200 var(--ease-out) ${
                    v.stock <= 0 ? "border-terra-300 text-tinta-700 opacity-50 cursor-not-allowed" : "border-terra-800 text-terra-50 hover:bg-terra-800 hover:text-terra-50 border-terra-300 text-tinta-700 hover:border-folha-600 hover:bg-folha-50"
                  }`}
                  disabled={v.stock <= 0}
                >
                  {v.size} {v.stock <= 0 && " - esgotado"}
                </button>
              ))}
            </div>
          </div>
          <AddToCartButton product={product} />
        </div>
      </div>
    </div>
  );
}
