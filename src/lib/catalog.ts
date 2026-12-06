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
    stock: Number(r.stock),
    art: r.art as ArtKey,
    image: String(r.image),
    available: Number(r.available) === 1,
  };
}

export async function getProducts(): Promise<Product[]> {
  const db = await getDb();
  const { rows } = await db.execute("SELECT * FROM products ORDER BY position, name");
  return rows.map(toProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  return (await getProducts()).find((p) => p.slug === slug);
}
