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
