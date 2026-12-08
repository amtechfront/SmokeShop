import { getDb } from "@/lib/db";
import type { InArgs } from "@libsql/client";

// Só o que a tela de confirmação precisa. Telefone e e-mail ficam de fora de propósito.
export interface PedidoPublico {
  id: string;
  code: string;
  status: string;
  customerName: string | null;
  shippingAddress: string | null;
  totalCents: number;
  paidAt: string | null;
  channel: string;
  createdAt: string;
}

// Aceita o id do pedido, o código curto ou o external_reference do Mercado Pago (smokeshop_<id>).
export async function buscarPedidoPublico(ref: string): Promise<PedidoPublico | null> {
  const limpo = ref.trim().replace(/^smokeshop_/, "");
  if (!/^[A-Za-z0-9_-]{4,64}$/.test(limpo)) return null;

  const db = await getDb();
  const result = await db.execute({
    sql: `SELECT id, code, status, customer_name, shipping_address, total_cents, paid_at, channel, created_at
          FROM orders WHERE id = ? OR code = ? LIMIT 1`,
    args: [limpo, limpo.toUpperCase()] as InArgs,
  });

  const row = result.rows[0] as unknown as Record<string, unknown> | undefined;
  if (!row) return null;

  return {
    id: String(row.id),
    code: String(row.code),
    status: String(row.status),
    customerName: row.customer_name ? String(row.customer_name) : null,
    shippingAddress: row.shipping_address ? String(row.shipping_address) : null,
    totalCents: row.total_cents ? Number(row.total_cents) : 0,
    paidAt: row.paid_at ? String(row.paid_at) : null,
    channel: String(row.channel),
    createdAt: String(row.created_at),
  };
}
