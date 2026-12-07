// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

// Banco temporário só para este teste (nunca o banco de verdade).
let orders: typeof import("@/lib/orders");
let dbMod: typeof import("@/lib/db");

const linha = (quantity: number) => ({ productId: "prod_001", productName: "Teste", unit: "un", quantity, unitCents: 500 });

async function estoque() {
  const db = await dbMod.getDb();
  const r = await db.execute({ sql: "SELECT stock FROM products WHERE id = ?", args: ["prod_001"] });
  return Number(r.rows[0].stock);
}

describe("orders: status, estoque e auditoria", () => {
  beforeAll(async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "smokeshop-"));
    process.env.DATABASE_URL = `file:${path.join(dir, "teste.db")}`;
    (globalThis as { __db?: unknown }).__db = undefined;
    dbMod = await import("@/lib/db");
    orders = await import("@/lib/orders");
  });

  it("pagamento confirmado baixa o estoque uma vez só", async () => {
    const antes = await estoque();
    const { id } = await orders.createOrder({ lines: [linha(2)], totalCents: 1000, channel: "mercadopago" });
    expect(await estoque()).toBe(antes); // criar o pedido não mexe no estoque

    expect((await orders.applyOrderStatus(id, "pagamento_confirmado")).ok).toBe(true);
    expect(await estoque()).toBe(antes - 2);

    await orders.applyOrderStatus(id, "pagamento_confirmado"); // aviso repetido do Mercado Pago
    expect(await estoque()).toBe(antes - 2);
  });

  it("cancelar pedido que nunca foi pago NÃO devolve estoque", async () => {
    const antes = await estoque();
    const { id } = await orders.createOrder({ lines: [linha(3)], totalCents: 1500, channel: "mercadopago" });
    await orders.applyOrderStatus(id, "cancelado");
    expect(await estoque()).toBe(antes);
  });

  it("cancelar pedido pago devolve o estoque uma vez só", async () => {
    const { id } = await orders.createOrder({ lines: [linha(1)], totalCents: 500, channel: "mercadopago" });
    await orders.applyOrderStatus(id, "pagamento_confirmado");
    const pago = await estoque();
    await orders.applyOrderStatus(id, "cancelado");
    expect(await estoque()).toBe(pago + 1);
    await orders.applyOrderStatus(id, "cancelado");
    expect(await estoque()).toBe(pago + 1);
  });

  it("grava a auditoria e os dados do cliente", async () => {
    const { id } = await orders.createOrder({
      lines: [linha(1)], totalCents: 500, channel: "mercadopago",
      customerName: "Maria", customerPhone: "49999991234", customerEmail: "m@e.com", shippingAddress: "Rua A, 1 - B - C/SC - CEP 89801-000",
    });
    await orders.applyOrderStatus(id, "pagamento_confirmado");
    const db = await dbMod.getDb();
    const log = await db.execute({ sql: "SELECT action FROM audit_logs WHERE target_id = ?", args: [id] });
    expect(log.rows.map((r) => String(r.action))).toContain("status_pagamento_confirmado");
    const o = await db.execute({ sql: "SELECT customer_name, shipping_address FROM orders WHERE id = ?", args: [id] });
    expect(String(o.rows[0].customer_name)).toBe("Maria");
    expect(String(o.rows[0].shipping_address)).toContain("CEP 89801-000");
  });
});
