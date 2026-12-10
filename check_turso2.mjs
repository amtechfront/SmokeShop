import { createClient } from "@libsql/client";
import * as fs from "fs";

// Ler token do arquivo temporário
const authToken = fs.readFileSync("C:/Users/Menao/Desktop/Workspace/../turso_token.txt", "utf8").trim();

const url = "libsql://smokeshop-amtechfront.aws-sa-east-1.turso.io";

async function main() {
  const db = createClient({ url, authToken });

  try {
    // 1. Verificar se a tabela orders existe
    console.log("=== Verificando se tabela orders existe ===");
    const tables = await db.execute({
      sql: "SELECT name FROM sqlite_master WHERE type='table' AND name='orders'",
      args: [],
    });
    console.log("Tabelas encontradas:", tables.rows.length > 0 ? tables.rows.map((r) => r.name).join(", ") : "Nenhuma");

    // 2. Verificar esquema da tabela orders
    console.log("\n=== Esquema da tabela orders ===");
    const schema = await db.execute({
      sql: "PRAGMA table_info(orders)",
      args: [],
    });
    console.log("Colunas:", schema.rows.length);
    schema.rows.forEach((r) => {
      console.log(`  ${r.name} (${r.type})`);
    });

    // 3. Verificar índices
    console.log("\n=== Índices da tabela orders ===");
    const indexes = await db.execute({
      sql: "PRAGMA index_list(orders)",
      args: [],
    });
    console.log("Índices:", indexes.rows.length);
    indexes.rows.forEach((r) => {
      console.log(`  ${r.name} (${r.origin}, unique=${r.origin === "u" ? "sim" : "não"})`);
    });

    // 4. Contar pedidos
    console.log("\n=== Contagem de pedidos ===");
    const count = await db.execute({
      sql: "SELECT COUNT(*) as n FROM orders",
      args: [],
    });
    console.log("Total de pedidos:", count.rows[0].n);

    // 5. Verificar se há coluna code
    const hasCodeCol = schema.rows.some((r) => r.name === "code");
    if (hasCodeCol) {
      console.log("\n=== Pedidos com código vazio ou nulo ===");
      const emptyCode = await db.execute({
        sql: "SELECT COUNT(*) as n FROM orders WHERE code IS NULL OR code = ''",
        args: [],
      });
      console.log("Pedidos sem código:", emptyCode.rows[0].n);

      console.log("\n=== Total de pedidos com código preenchido ===");
      const withCode = await db.execute({
        sql: "SELECT COUNT(*) as n FROM orders WHERE code IS NOT NULL AND code != ''",
        args: [],
      });
      console.log("Pedidos com código:", withCode.rows[0].n);
    } else {
      console.log("\n=== Coluna 'code' NÃO existe na tabela orders ===");
    }

    db.close();
  } catch (err) {
    console.error("Erro:", err.message);
    db.close();
    process.exit(1);
  }
}

main();
