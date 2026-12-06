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
