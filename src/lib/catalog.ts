import "server-only";
import { getDb } from "@/lib/db";
import type { ArtKey, CategoryId, Product } from "@/types";

function toProduct(r: Record<string, unknown>): Product {
  return {
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    category: r.category as CategoryId,
    description: String(r.description),
    unit: String(r.unit),
    price: Number(r.price_cents) / 100,
    pricePromo: r.price_promo_cents ? Number(r.price_promo_cents) / 100 : undefined,
    stock: Number(r.stock),
    art: r.art as ArtKey,
    image: String(r.image),
    images: JSON.parse(String(r.images_json ?? '[]')),
    variants: JSON.parse(String(r.variants_json ?? '[]')),
    sku: String(r.sku ?? ''),
    categoryId: r.category_id ? String(r.category_id) : undefined,
    available: Number(r.available) === 1,
    featured: Number(r.featured) === 1,
  };
}

export async function getProducts({ featured }: { featured?: boolean } = {}): Promise<Product[]> {
  const db = await getDb();
  const sql = featured
    ? "SELECT * FROM products WHERE featured = 1 AND available = 1 ORDER BY position, name"
    : "SELECT * FROM products WHERE available = 1 ORDER BY position, name";
  const { rows } = await db.execute(sql);
  return rows.map(toProduct);
}

export async function getAdminProducts(): Promise<Product[]> {
  const db = await getDb();
  const { rows } = await db.execute("SELECT * FROM products ORDER BY position, name");
  return rows.map(toProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  return (await getProducts()).find((p) => p.slug === slug);
}
