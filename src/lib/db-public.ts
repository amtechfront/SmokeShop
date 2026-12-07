import { createClient, type Client } from "@libsql/client";

const globalForDb = globalThis as unknown as { __dbPublic?: Promise<Client> };

export function getDbPublic(): Promise<Client> {
  if (!globalForDb.__dbPublic) {
    const url =
      process.env.LIBSQL_URL ||
      process.env.DATABASE_URL ||
      "file:data/smokeshop.db";
    const db = createClient({
      url,
      authToken: process.env.LIBSQL_AUTH_TOKEN || process.env.DATABASE_AUTH_TOKEN,
    });
    globalForDb.__dbPublic = Promise.resolve(db);
  }
  return globalForDb.__dbPublic;
}
