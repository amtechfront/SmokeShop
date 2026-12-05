import "server-only";
import { getDb } from "@/lib/db";
import type { OrderStatus } from "@/lib/order-labels";

export interface OrderRow {
  id: string;
  channel: string;
  status: OrderStatus;
  totalCents: number;
  createdAt: string;
  paidAt: string | null;
  mpPaymentId: string | null;
}

const toOrder = (r: Record<string, unknown>): OrderRow => ({
  id: String(r.id),
  channel: String(r.channel),
  status: r.status as OrderStatus,
  totalCents: Number(r.total_cents),
  createdAt: String(r.created_at),
  paidAt: r.paid_at ? String(r.paid_at) : null,
  mpPaymentId: r.mp_payment_id ? String(r.mp_payment_id) : null,
});

export async function listOrders(status?: string): Promise<OrderRow[]> {
  const db = await getDb();
  const { rows } = status
    ? await db.execute({ sql: "SELECT * FROM orders WHERE status = ? ORDER BY created_at DESC LIMIT 200", args: [status] })
    : await db.execute("SELECT * FROM orders ORDER BY created_at DESC LIMIT 200");
  return rows.map(toOrder);
}

export async function getOrder(id: string) {
  const db = await getDb();
  const order = (await db.execute({ sql: "SELECT * FROM orders WHERE id = ?", args: [id] })).rows[0];
  if (!order) return undefined;
  const items = (await db.execute({ sql: "SELECT * FROM order_items WHERE order_id = ? ORDER BY id", args: [id] })).rows;
  return {
    order: toOrder(order),
    stockApplied: Number(order.stock_applied) === 1,
    items: items.map((i) => ({
      productName: String(i.product_name),
      details: String(i.details),
      size: String(i.size),
      quantity: Number(i.quantity),
      unitCents: Number(i.unit_cents),
    })),
  };
}

export async function orderSummary() {
  const db = await getDb();
  const { rows } = await db.execute("SELECT status, COUNT(*) AS n, COALESCE(SUM(total_cents), 0) AS cents FROM orders GROUP BY status");
  const by = new Map(rows.map((r) => [String(r.status), { n: Number(r.n), cents: Number(r.cents) }]));
  const get = (s: string) => by.get(s) ?? { n: 0, cents: 0 };
  return {
    waiting: get("aguardando_pagamento").n + get("aguardando_contato").n,
    paid: get("pago").n + get("enviado").n,
    paidCents: get("pago").cents + get("enviado").cents,
  };
}
