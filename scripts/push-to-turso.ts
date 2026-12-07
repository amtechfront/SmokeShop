/**
 * scripts/push-to-turso.ts
 *
 * Aplica o schema e os dados iniciais (seed) do SmokeShop em um banco Turso
 * (LibSQL), usando LIBSQL_URL + LIBSQL_AUTH_TOKEN.
 *
 * Executar UMA vez antes do primeiro deploy na Vercel:
 *
 *   npx tsx scripts/push-to-turso.ts
 *
 * Variáveis de ambiente obrigatórias (defina no .env.local ou na Vercel):
 *   LIBSQL_URL        ex: libsql://smokeshop-seu-usuario.turso.io
 *   LIBSQL_AUTH_TOKEN o token de autenticação do Turso
 *
 * O script é idempotente:CREATE TABLE IF NOT EXISTS e INSERT ... ON CONFLICT
 * DO NOTHING, então pode ser reexecutado com segurança.
 */
import "server-only";
import { createClient, type InStatement } from "@libsql/client";
import { seedProducts } from "../src/data/seed";
import { CATEGORIES } from "../src/data/categories";

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    unit TEXT NOT NULL,
    price_cents INTEGER NOT NULL,
    price_promo_cents INTEGER DEFAULT NULL,
    sku TEXT DEFAULT '',
    stock INTEGER NOT NULL DEFAULT 0,
    weight_g INTEGER DEFAULT NULL,
    width_cm INTEGER DEFAULT NULL,
    height_cm INTEGER DEFAULT NULL,
    depth_cm INTEGER DEFAULT NULL,
    category_id TEXT DEFAULT NULL,
    art TEXT NOT NULL,
    image TEXT NOT NULL DEFAULT '',
    images_json TEXT NOT NULL DEFAULT '[]',
    variants_json TEXT NOT NULL DEFAULT '[]',
    available INTEGER NOT NULL DEFAULT 1,
    position INTEGER NOT NULL DEFAULT 0,
    featured INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    parent_id TEXT DEFAULT NULL,
    position INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS config (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS coupons (
    code TEXT PRIMARY KEY,
    type TEXT NOT NULL CHECK (type IN ('percent','fixed')),
    value_cents INTEGER NOT NULL,
    min_subtotal_cents INTEGER NOT NULL DEFAULT 0,
    max_uses INTEGER DEFAULT NULL,
    used_count INTEGER NOT NULL DEFAULT 0,
    expires_at TEXT DEFAULT NULL,
    active INTEGER NOT NULL DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS banners (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL DEFAULT '',
    image_desktop TEXT NOT NULL DEFAULT '',
    image_mobile TEXT NOT NULL DEFAULT '',
    link_url TEXT NOT NULL DEFAULT '',
    position INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    channel TEXT NOT NULL,
    status TEXT NOT NULL,
    total_cents INTEGER NOT NULL,
    tracking_code TEXT DEFAULT '',
    customer_name TEXT DEFAULT '',
    customer_phone TEXT DEFAULT '',
    customer_email TEXT DEFAULT '',
    shipping_address TEXT DEFAULT '',
    stock_applied INTEGER NOT NULL DEFAULT 0,
    stock_restored INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    paid_at TEXT,
    mp_payment_id TEXT DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT NOT NULL REFERENCES orders(id),
    product_id TEXT NOT NULL,
    product_name TEXT NOT NULL,
    unit TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unit_cents INTEGER NOT NULL,
    variant_label TEXT DEFAULT ''
  )`,
  `CREATE INDEX IF NOT EXISTS idx_orders_created ON orders (created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_items_order ON order_items (order_id)`,
  `CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL,
    target_id TEXT DEFAULT '',
    details TEXT DEFAULT '',
    ip TEXT DEFAULT '',
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs (created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs (action)`,
];

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Variável de ambiente ${name} não definida. Defina LIBSQL_URL e LIBSQL_AUTH_TOKEN antes de executar este script.`,
    );
  }
  return value;
}

async function main() {
  const url = requiredEnv("LIBSQL_URL");
  const authToken = requiredEnv("LIBSQL_AUTH_TOKEN");

  console.log(`[push-to-turso] Conectando ao Turso: ${url}`);

  const db = createClient({ url, authToken });

  await db.execute("PRAGMA foreign_keys = ON");
  console.log("[push-to-turso] Aplicando schema...");
  await db.batch(SCHEMA, "write");
  console.log("[push-to-turso] Schema aplicado com sucesso.");

  console.log("[push-to-turso] Populando categorias...");
  const catStmts: InStatement[] = CATEGORIES.map((c, i) => ({
    sql: `INSERT INTO categories (id, name, slug, parent_id, position) VALUES (?, ?, ?, NULL, ?)
          ON CONFLICT(id) DO NOTHING`,
    args: [`cat_${c.id}`, c.label, c.id, i],
  }));
  await db.batch(catStmts, "write");

  const catBySlug: Record<string, string> = {};
  for (const c of CATEGORIES) catBySlug[c.id] = `cat_${c.id}`;

  console.log("[push-to-turso] Populando produtos...");
  const stmts: InStatement[] = seedProducts.map((p, i) => ({
    sql: `INSERT INTO products (id, slug, name, category, description, unit, price_cents, stock, art, image, available, position, featured, category_id)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO NOTHING`,
    args: [
      p.id,
      p.slug,
      p.name,
      p.category,
      p.description,
      p.unit,
      Math.round(p.price * 100),
      p.stock,
      p.art,
      p.image,
      p.available ? 1 : 0,
      i,
      p.featured ? 1 : 0,
      catBySlug[p.category] ?? null,
    ],
  }));
  await db.batch(stmts, "write");

  console.log("[push-to-turso] Pré-populando site_settings...");
  await db.batch([
    { sql: "INSERT INTO site_settings (key, value) VALUES ('free_shipping_min_cents', '29900') ON CONFLICT(key) DO NOTHING", args: [] },
    { sql: "INSERT INTO site_settings (key, value) VALUES ('age_gate_enabled', '1') ON CONFLICT(key) DO NOTHING", args: [] },
    { sql: "INSERT INTO site_settings (key, value) VALUES ('age_gate_text', 'Você tem 18 anos ou mais?') ON CONFLICT(key) DO NOTHING", args: [] },
    { sql: "INSERT INTO site_settings (key, value) VALUES ('top_bar_text', 'Frete grátis acima de R$ 299,00 · Envio para todo o Brasil') ON CONFLICT(key) DO NOTHING", args: [] },
    { sql: "INSERT INTO site_settings (key, value) VALUES ('whatsapp_number', '5511999999999') ON CONFLICT(key) DO NOTHING", args: [] },
    { sql: "INSERT INTO site_settings (key, value) VALUES ('instagram_url', '') ON CONFLICT(key) DO NOTHING", args: [] },
    { sql: "INSERT INTO site_settings (key, value) VALUES ('support_email', '') ON CONFLICT(key) DO NOTHING", args: [] },
    { sql: "INSERT INTO site_settings (key, value) VALUES ('cnpj', '') ON CONFLICT(key) DO NOTHING", args: [] },
    { sql: "INSERT INTO site_settings (key, value) VALUES ('coupon_modal_code', 'PRIMEIRACOMPRA') ON CONFLICT(key) DO NOTHING", args: [] },
    { sql: "INSERT INTO site_settings (key, value) VALUES ('coupon_modal_discount', '5') ON CONFLICT(key) DO NOTHING", args: [] },
    { sql: "INSERT INTO site_settings (key, value) VALUES ('coupon_modal_min_subtotal', '10000') ON CONFLICT(key) DO NOTHING", args: [] },
  ], "write");

  console.log("[push-to-turso] Concluído com sucesso. Banco Turso pronto para produção.");
  process.exit(0);
}

main().catch((err) => {
  console.error("[push-to-turso] ERRO:", err);
  process.exit(1);
});
