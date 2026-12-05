import "server-only";
import { getDb } from "@/lib/db";
import type { Product, Size, Variant } from "@/types";

type Row = Record<string, unknown>;

function toVariant(r: Row): Variant {
  return { id: String(r.id), size: r.size as Size, color: String(r.color), stock: Number(r.stock) };
}

function toProduct(r: Row, variants: Variant[]): Product {
  return {
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    description: String(r.description),
    price: Number(r.price_cents) / 100,
    image: String(r.image),
    kind: String(r.kind) as Product["kind"],
    color: String(r.color),
    accent: String(r.accent),
    available: Number(r.available) === 1,
    variants,
  };
}

const SIZE_ORDER: Record<string, number> = { P: 0, M: 1, G: 2, GG: 3, U: 4 };

export async function getProducts(availableOnly = false): Promise<Product[]> {
  const db = await getDb();
  const sql = availableOnly
    ? "SELECT * FROM products WHERE available = 1 ORDER BY position, name"
    : "SELECT * FROM products ORDER BY position, name";
  const [p, v] = await Promise.all([
    db.execute(sql),
    db.execute("SELECT * FROM variants"),
  ]);
  const byProduct = new Map<string, Variant[]>();
  for (const row of v.rows) {
    const key = String(row.product_id);
    byProduct.set(key, [...(byProduct.get(key) ?? []), toVariant(row)]);
  }
  return p.rows.map((r) =>
    toProduct(r, (byProduct.get(String(r.id)) ?? []).sort((a, b) => SIZE_ORDER[a.size] - SIZE_ORDER[b.size]))
  );
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: `SELECT * FROM products WHERE slug = ? LIMIT 1`,
    args: [slug],
  });
  if (rows.length === 0) return undefined;
  const productRow = rows[0] as Record<string, unknown>;
  const { rows: variantRows } = await db.execute({
    sql: `SELECT * FROM variants WHERE product_id = ?`,
    args: [String(productRow.id)],
  });
  const variants = variantRows
    .map((r) => toVariant(r))
    .sort((a, b) => SIZE_ORDER[a.size] - SIZE_ORDER[b.size]);
  return toProduct(productRow, variants);
}

export async function findVariantById(variantId: string) {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: `
      SELECT v.id, v.size, v.color, v.stock, v.product_id,
             p.id AS product_id_denorm, p.slug, p.name, p.description, p.price_cents,
             p.kind, p.color, p.accent, p.image, p.available, p.position
      FROM variants v
      JOIN products p ON p.id = v.product_id
      WHERE v.id = ?
    `,
    args: [variantId],
  });
  const row = rows[0];
  if (!row) return undefined;
  return {
    product: {
      id: String(row.product_id_denorm ?? row.product_id),
      slug: String(row.slug),
      name: String(row.name),
      description: String(row.description),
      price: Number(row.price_cents) / 100,
      image: String(row.image),
      kind: String(row.kind) as Product["kind"],
      color: String(row.color),
      accent: String(row.accent),
      available: Number(row.available) === 1,
      variants: [],
    },
    variant: {
      id: String(row.id),
      size: String(row.size) as Size,
      color: String(row.color),
      stock: Number(row.stock),
    },
  };
}
