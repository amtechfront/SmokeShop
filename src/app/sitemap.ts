import { MetadataRoute } from "next";
import { getProducts } from "@/lib/catalog";

const BASE_URL = (process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");

// Carrinho, checkout e confirmação ficam de fora: são páginas pessoais e o robots.ts já bloqueia.
// Sem lastModified de propósito: se o catálogo ganhar um campo de data de atualização,
// vale usar ele aqui em vez de uma data inventada.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();

  const productUrls: MetadataRoute.Sitemap = products
    .filter((p) => p.available)
    .map((p) => ({
      url: `${BASE_URL}/produto/${p.slug}`,
    }));

  return [
    { url: BASE_URL },
    { url: `${BASE_URL}/produtos` },
    { url: `${BASE_URL}/monte-seu-kit` },
    ...productUrls,
  ];
}
