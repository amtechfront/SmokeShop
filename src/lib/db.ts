import "server-only";
import fs from "node:fs";
import path from "node:path";
import { createClient, type Client, type InStatement } from "@libsql/client";
import { seedProducts } from "@/data/seed";
import { seedStamps } from "@/data/stamps";
import { runMigrations } from "@/lib/migrations";

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price_cents INTEGER NOT NULL,
    art TEXT NOT NULL,
    shirt TEXT NOT NULL,
    ink TEXT NOT NULL,
    image TEXT NOT NULL DEFAULT '',
    available INTEGER NOT NULL DEFAULT 1,
    position INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS variants (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL REFERENCES products(id),
    size TEXT NOT NULL,
    color TEXT NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    UNIQUE (product_id, size)
  )`,
  `CREATE TABLE IF NOT EXISTS stamps (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    glyph TEXT NOT NULL,
    image TEXT NOT NULL DEFAULT '',
    ink TEXT NOT NULL,
    ink_light TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    position INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    channel TEXT NOT NULL,
    status TEXT NOT NULL,
    total_cents INTEGER NOT NULL,
    mp_payment_id TEXT,
    stock_applied INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    paid_at TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT NOT NULL REFERENCES orders(id),
    variant_id TEXT NOT NULL,
    product_name TEXT NOT NULL,
    details TEXT NOT NULL,
    size TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unit_cents INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_orders_created ON orders (created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_items_order ON order_items (order_id)`,
];

const globalForDb = globalThis as unknown as { __db?: Promise<Client> };

export function getDb(): Promise<Client> {
  if (!globalForDb.__db) globalForDb.__db = init();
  return globalForDb.__db;
}

async function init(): Promise<Client> {
  const url = process.env.DATABASE_URL || "file:./data/tabacaria.db";
  if (url.startsWith("file:")) {
    fs.mkdirSync(path.dirname(path.resolve(url.slice("file:".length))), { recursive: true });
  }
  const db = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN });
  await db.execute("PRAGMA foreign_keys = ON");
  await db.batch(SCHEMA, "write");

  await runMigrations(db);

  const { rows } = await db.execute("SELECT COUNT(*) AS n FROM products");
  if (Number(rows[0].n) === 0) await seed(db);
  return db;
}

async function seed(db: Client) {
  const stmts: InStatement[] = [];
  seedProducts.forEach((p, i) => {
    stmts.push({
      sql: `INSERT INTO products (id, slug, name, description, price_cents, art, shirt, ink, image, available, position)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [p.id, p.slug, p.name, p.description, Math.round(p.price * 100), p.art, p.shirt, p.ink, p.image, p.available ? 1 : 0, i],
    });
    for (const v of p.variants) {
      stmts.push({
        sql: "INSERT INTO variants (id, product_id, size, color, stock) VALUES (?, ?, ?, ?, ?)",
        args: [v.id, p.id, v.size, v.color, v.stock],
      });
    }
  });
  seedStamps.forEach((s, i) => {
    stmts.push({
      sql: "INSERT INTO stamps (id, name, glyph, image, ink, ink_light, active, position) VALUES (?, ?, ?, ?, ?, ?, 1, ?)",
      args: [s.id, s.name, s.id, `/stamps/${s.id}.png`, s.ink, s.inkLight, i],
    });
  });
  await db.batch(stmts, "write");
}
