// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

let dbMod: typeof import("@/lib/db");

async function exec(sql: string, args: unknown[] = []) {
  const db = await dbMod.getDb();
  return db.execute({ sql, args: args as any });
}

async function contarPedidosPorStatus(status: string) {
  const res = await exec(
    `SELECT COUNT(*) as n FROM orders WHERE status = ?`,
    [status],
  );
  const row = (res.rows as unknown[])[0] as unknown as Record<string, unknown>;
  return Number(row.n ?? 0);
}

async function limparPedidos() {
  await exec(`DELETE FROM orders`);
}

describe("pedido-limite", () => {
  beforeAll(async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "smokeshop-limite-"));
    process.env.DATABASE_URL = `file:${path.join(dir, "teste.db")}`;
    (globalThis as { __db?: unknown }).__db = undefined;
    dbMod = await import("@/lib/db");
  });

  it("deve permitir pedidos quando não há pendentes", async () => {
    await limparPedidos();
    const { verificarLimitePedidosPendentes } = await import("@/lib/pedido-limite");

    const res = await verificarLimitePedidosPendentes(
      new Headers({ "x-forwarded-for": "1.2.3.4" }),
      "cliente@teste.com",
    );
    expect(res.ok).toBe(true);
  });

  it("deve bloquear quando excede o limite por IP (5 pedidos pendentes)", async () => {
    await limparPedidos();

    // Cria 5 pedidos pendentes com o mesmo IP (usando customer_phone como proxy de IP)
    for (let i = 0; i < 5; i++) {
      await exec(
        `INSERT INTO orders (id, code, channel, status, total_cents, customer_name, customer_phone, customer_email, shipping_address, created_at)
         VALUES (?, ?, 'whatsapp', 'aguardando_confirmacao', 1000, 'Cliente', '1.2.3.4', 'cliente@teste.com', 'Endereço', datetime('now'))`,
        [`pedido_ip_${i}`],
      );
    }

    const { verificarLimitePedidosPendentes } = await import("@/lib/pedido-limite");

    const res = await verificarLimitePedidosPendentes(
      new Headers({ "x-forwarded-for": "1.2.3.4" }),
      "cliente@teste.com",
    );
    expect(res.ok).toBe(false);
    expect(res.erro).toContain("Limite de 5 pedidos pendentes por IP");
  });

  it("deve bloquear quando excede o limite por e-mail (5 pedidos pendentes)", async () => {
    await limparPedidos();

    // Cria 5 pedidos pendentes com o mesmo e-mail, IPs diferentes
    for (let i = 0; i < 5; i++) {
      await exec(
        `INSERT INTO orders (id, code, channel, status, total_cents, customer_name, customer_phone, customer_email, shipping_address, created_at)
         VALUES (?, ?, 'whatsapp', 'aguardando_confirmacao', 1000, 'Cliente', '551199999000${i}', 'cliente@teste.com', 'Endereço', datetime('now'))`,
        [`pedido_email_${i}`],
      );
    }

    const { verificarLimitePedidosPendentes } = await import("@/lib/pedido-limite");

    const res = await verificarLimitePedidosPendentes(
      new Headers({ "x-forwarded-for": "9.9.9.9" }),
      "cliente@teste.com",
    );
    expect(res.ok).toBe(false);
    expect(res.erro).toContain("Limite de 5 pedidos pendentes por e-mail");
  });

  it("não conta pedidos de outros status no limite", async () => {
    await limparPedidos();

    // 5 pedidos pagos (não contam para o limite)
    for (let i = 0; i < 5; i++) {
      await exec(
        `INSERT INTO orders (id, code, channel, status, total_cents, customer_name, customer_phone, customer_email, shipping_address, created_at)
         VALUES (?, ?, 'whatsapp', 'pagamento_confirmado', 1000, 'Cliente', '1.2.3.4', 'cliente@teste.com', 'Endereço', datetime('now'))`,
        [`pedido_pago_${i}`],
      );
    }

    const { verificarLimitePedidosPendentes } = await import("@/lib/pedido-limite");

    const res = await verificarLimitePedidosPendentes(
      new Headers({ "x-forwarded-for": "1.2.3.4" }),
      "cliente@teste.com",
    );
    expect(res.ok).toBe(true);
  });
});
