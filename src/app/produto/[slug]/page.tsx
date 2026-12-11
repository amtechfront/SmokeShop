import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/AddToCart";
import { ProductArt } from "@/components/ProductArt";
import { getCategory } from "@/data/categories";
import { getProductBySlug, getProducts } from "@/lib/catalog";
import { formatBRL } from "@/lib/format";
import { getStoreConfig } from "@/lib/store-config";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const config = await getStoreConfig();
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produto não encontrado" };
  return {
    title: `${product.name} | ${config.siteTitle}`,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      url: `https://smokeshop.example.com/produto/${product.slug}`,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const config = await getStoreConfig();
  const product = await getProductBySlug(slug);
  if (!product || !product.available) notFound();
  const cat = getCategory(product.category);

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-6 md:py-12">
      <nav aria-label="Você está em" className="mb-6 text-muted">
        <Link href="/" className="font-bold hover:text-leaf">Início</Link>
        <span aria-hidden="true"> / </span>
        <Link href={`/produtos?categoria=${cat.id}`} className="hover:text-leaf">{cat.label}</Link>
        <span aria-hidden="true"> / </span>
        <span className="text-text">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* TODO: trocar o desenho por next/image quando houver foto real em public/products/ */}
        <div className="thumb dots relative grid min-h-[320px] place-items-center p-8" style={{ "--tint": cat.ink } as React.CSSProperties}>
          <span className="absolute left-3 top-3 rounded-full border-2 border-ink bg-bg-soft px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider">
            {cat.label}
          </span>
          <ProductArt art={product.art} ink={cat.ink} label={product.name} className="w-[50%] max-w-xs" />
        </div>
        <div className="flex flex-col justify-center">
          <p className="kicker">{cat.label}</p>
          <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl">{product.name}</h1>
          <p className="mt-2 text-xl text-muted">{product.unit}</p>
          <p className="mt-5"><span className="price-tag text-3xl">{formatBRL(product.price)}</span></p>
          <p className="mt-5 max-w-md text-xl leading-snug text-muted">{product.description}</p>
          <div className="mt-8"><AddToCart product={product} /></div>
          <ul className="mt-8 grid gap-2 border-t-[3px] border-dashed border-ink pt-5 text-base font-medium sm:grid-cols-3">
            <li className="flex items-center gap-2"><span aria-hidden="true">💳</span> Pix ou cartão</li>
            <li className="flex items-center gap-2"><span aria-hidden="true">💬</span> Pedido pelo WhatsApp</li>
            <li className="flex items-center gap-2"><span aria-hidden="true">🔁</span> Troca em 30 dias</li>
          </ul>
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            description: product.description,
            image: product.image,
            brand: { "@type": "Brand", name: config.name },
            offers: {
              "@type": "Offer",
              price: product.price,
              priceCurrency: "BRL",
              availability: product.available
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
              url: `https://smokeshop.example.com/produto/${product.slug}`,
            },
          }),
        }}
      />
    </div>
  );
}
