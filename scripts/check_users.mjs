import { createClient } from "@libsql/client";
import fs from "node:fs";
import path from "node:path";

// Carregar .env.production manualmente (sem dependência dotenv)
const envPath = path.resolve(".env.production");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx > 0) {
      const key = trimmed.slice(0, eqIdx).trim();
      const value = trimmed.slice(eqIdx + 1).trim().replace(/^"(.*)"$/, "$1");
      if (!process.env[key]) process.env[key] = value;
    }
  }
}

const url = process.env.LIBSQL_URL || process.env.DATABASE_URL;
const token = process.env.LIBSQL_AUTH_TOKEN || process.env.DATABASE_AUTH_TOKEN;

if (!url) {
  console.error("LIBSQL_URL/DATABASE_URL não definida no .env.production");
  console.log("LIBSQL_URL definida:", Boolean(process.env.LIBSQL_URL));
  console.log("DATABASE_URL definida:", Boolean(process.env.DATABASE_URL));
  process.exit(1);
}

console.log("Conectando ao banco:", url.replace(/:[^@]+@/, ":***@"));

const db = createClient({ url, authToken: token });

try {
  // Verificar se tabela users existe
  const tables = await db.execute({
    sql: "SELECT name FROM sqlite_master WHERE type='table' AND name='users'",
    args: [],
  });
  console.log("Tabela users existe:", tables.rows.length > 0);

  if (tables.rows.length === 0) {
    process.exit(0);
  }

  // Listar todos os usuários
  const users = await db.execute({
    sql: "SELECT id, name, email, whatsapp, created_at FROM users",
    args: [],
  });
  console.log("\nUsuários encontrados:", users.rows.length);
  for (const row of users.rows) {
    console.log(
      `  id=${row.id} | nome=${row.name} | email=${row.email} | whatsapp=${row.whatsapp ?? ""} | criado=${row.created_at}`
    );
  }

  // Procurar especificamente o email de teste
  const testUser = await db.execute({
    sql: "SELECT id, name, email, whatsapp FROM users WHERE email = ?",
    args: ["teste@teste.com"],
  });
  console.log("\nUsuário teste@teste.com encontrado:", testUser.rows.length > 0);
} catch (err) {
  console.error("Erro:", err);
} finally {
  db.close();
}
