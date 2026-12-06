import "server-only";
import fs from "node:fs";
import path from "node:path";
import { createClient, type Client, type InStatement } from "@libsql/client";
import { seedProducts } from "@/data/seed";

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    unit TEXT NOT NULL,
    price_cents INTEGER NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    art TEXT NOT NULL,
    image TEXT NOT NULL DEFAULT '',
    available INTEGER NOT NULL DEFAULT 1,
    position INTEGER NOT NULL DEFAULT 0,
    featured INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS config (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    channel TEXT NOT NULL,
    status TEXT NOT NULL,
    total_cents INTEGER NOT NULL,
    stock_applied INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    paid_at TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT NOT NULL REFERENCES orders(id),
    product_id TEXT NOT NULL,
    product_name TEXT NOT NULL,
    unit TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unit_cents INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_orders_created ON orders (created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_items_order ON order_items (order_id)`,
];

// Uma conexão só por processo. O arquivo local serve para desenvolvimento;
// em produção troque DATABASE_URL (e DATABASE_AUTH_TOKEN) por um banco Turso.
const globalForDb = globalThis as unknown as { __db?: Promise<Client> };

export function getDb(): Promise<Client> {
  if (!globalForDb.__db) globalForDb.__db = init();
  return globalForDb.__db;
}

async function init(): Promise<Client> {
  const url = process.env.DATABASE_URL || "file:./data/smokeshop.db";
  if (url.startsWith("file:")) {
    fs.mkdirSync(path.dirname(path.resolve(url.slice("file:".length))), { recursive: true });
  }
  const db = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN });
  await db.execute("PRAGMA foreign_keys = ON");
  await db.batch(SCHEMA, "write");

  const { rows } = await db.execute("SELECT COUNT(*) AS n FROM products");
  if (Number(rows[0].n) === 0) await seed(db);
  return db;
}

async function seed(db: Client) {
  const stmts: InStatement[] = seedProducts.map((p, i) => ({
    sql: `INSERT INTO products (id, slug, name, category, description, unit, price_cents, stock, art, image, available, position, featured)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [p.id, p.slug, p.name, p.category, p.description, p.unit, Math.round(p.price * 100), p.stock, p.art, p.image, p.available ? 1 : 0, i, p.featured ? 1 : 0],
  }));
  await db.batch(stmts, "write");
}
