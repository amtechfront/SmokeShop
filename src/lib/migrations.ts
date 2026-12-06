import "server-only";
import type { Client } from "@libsql/client";

export type Migration = {
  id: number;
  name: string;
  up: (db: Client) => Promise<void>;
};

const MIGRATIONS: Migration[] = [
  {
    id: 1,
    name: "initial_schema",
    up: async (db) => {
      await db.execute({
        sql: `
          CREATE TABLE IF NOT EXISTS schema_migrations (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            applied_at TEXT NOT NULL DEFAULT (datetime('now'))
          )
        `,
        args: [],
      });
    },
  },
  {
    id: 2,
    name: "add_featured_column",
    up: async (db) => {
      await db.execute({
        sql: `ALTER TABLE products ADD COLUMN featured INTEGER NOT NULL DEFAULT 0`,
        args: [],
      });
    },
  },
  {
    id: 3,
    name: "add_config_table",
    up: async (db) => {
      await db.execute({
        sql: `CREATE TABLE IF NOT EXISTS config (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL DEFAULT ''
        )`,
        args: [],
      });
      // Valores padrão de configuração
      await db.batch([
        {
          sql: `INSERT INTO config (key, value) VALUES ('hero_title', 'Tudo pro seu rolê, com alma roots.') ON CONFLICT(key) DO NOTHING`,
          args: [],
        },
        {
          sql: `INSERT INTO config (key, value) VALUES ('hero_subtitle', 'Escolha os produtos, monte a sacola e peça pelo WhatsApp. A gente confirma o pagamento e combina a entrega com você.') ON CONFLICT(key) DO NOTHING`,
          args: [],
        },
        {
          sql: `INSERT INTO config (key, value) VALUES ('coupon_code', 'PRIMEIRACOMPRA') ON CONFLICT(key) DO NOTHING`,
          args: [],
        },
        {
          sql: `INSERT INTO config (key, value) VALUES ('coupon_discount', '5') ON CONFLICT(key) DO NOTHING`,
          args: [],
        },
        {
          sql: `INSERT INTO config (key, value) VALUES ('coupon_min_subtotal', '10000') ON CONFLICT(key) DO NOTHING`,
          args: [],
        },
      ], "write");
    },
  },
  {
    id: 4,
    name: "admin_tables_v4",
    up: async (db) => {
      // Tabela de categorias (com suporte a subcategorias via parent_id)
      await db.execute({
        sql: `CREATE TABLE IF NOT EXISTS categories (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          slug TEXT NOT NULL UNIQUE,
          parent_id TEXT DEFAULT NULL,
          position INTEGER NOT NULL DEFAULT 0
        )`,
        args: [],
      });

      // Tabela de configurações da loja (site_settings)
      await db.execute({
        sql: `CREATE TABLE IF NOT EXISTS site_settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL DEFAULT ''
        )`,
        args: [],
      });

      // Tabela de cupons de desconto
      await db.execute({
        sql: `CREATE TABLE IF NOT EXISTS coupons (
          code TEXT PRIMARY KEY,
          type TEXT NOT NULL CHECK (type IN ('percent','fixed')),
          value_cents INTEGER NOT NULL,
          min_subtotal_cents INTEGER NOT NULL DEFAULT 0,
          max_uses INTEGER DEFAULT NULL,
          used_count INTEGER NOT NULL DEFAULT 0,
          expires_at TEXT DEFAULT NULL,
          active INTEGER NOT NULL DEFAULT 1
        )`,
        args: [],
      });

      // Tabela de banners da vitrine
      await db.execute({
        sql: `CREATE TABLE IF NOT EXISTS banners (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL DEFAULT '',
          image_desktop TEXT NOT NULL DEFAULT '',
          image_mobile TEXT NOT NULL DEFAULT '',
          link_url TEXT NOT NULL DEFAULT '',
          position INTEGER NOT NULL DEFAULT 0,
          active INTEGER NOT NULL DEFAULT 1
        )`,
        args: [],
      });

      // Valores padrão de site_settings
      await db.batch([
        { sql: `INSERT INTO site_settings (key, value) VALUES ('free_shipping_min_cents', '29900') ON CONFLICT(key) DO NOTHING`, args: [] },
        { sql: `INSERT INTO site_settings (key, value) VALUES ('age_gate_enabled', '1') ON CONFLICT(key) DO NOTHING`, args: [] },
        { sql: `INSERT INTO site_settings (key, value) VALUES ('age_gate_text', 'Você tem 18 anos ou mais?') ON CONFLICT(key) DO NOTHING`, args: [] },
        { sql: `INSERT INTO site_settings (key, value) VALUES ('top_bar_text', 'Frete grátis acima de R$ 299,00 · Envio para todo o Brasil') ON CONFLICT(key) DO NOTHING`, args: [] },
        { sql: `INSERT INTO site_settings (key, value) VALUES ('whatsapp', '5511999999999') ON CONFLICT(key) DO NOTHING`, args: [] },
        { sql: `INSERT INTO site_settings (key, value) VALUES ('instagram', '') ON CONFLICT(key) DO NOTHING`, args: [] },
        { sql: `INSERT INTO site_settings (key, value) VALUES ('email', '') ON CONFLICT(key) DO NOTHING`, args: [] },
        { sql: `INSERT INTO site_settings (key, value) VALUES ('cnpj', '') ON CONFLICT(key) DO NOTHING`, args: [] },
      ], "write");
    },
  },
];

export async function runMigrations(db: Client): Promise<void> {
  await MIGRATIONS[0].up(db);
  const { rows: applied } = await db.execute({
    sql: "SELECT id FROM schema_migrations ORDER BY id",
    args: [],
  });
  const appliedIds = new Set(applied.map((r) => Number(r.id)));
  for (const migration of MIGRATIONS) {
    if (appliedIds.has(migration.id)) continue;
    await migration.up(db);
    await db.execute({
      sql: "INSERT INTO schema_migrations (id, name) VALUES (?, ?)",
      args: [migration.id, migration.name],
    });
  }
}
