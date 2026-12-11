import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isClient, getEmailFromToken } from "@/lib/auth-client";
import { getDb } from "@/lib/db";
import type { InArgs } from "@libsql/client";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isClient())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const token = (await cookies()).get("__Host-client_session")?.value;
  const email = getEmailFromToken(token);
  if (!email) {
    return NextResponse.json({ error: "Sessão inválida" }, { status: 401 });
  }

  const { id } = await params;
  const db = await getDb();

  // Busca o pedido e já confere que pertence ao cliente logado (por e-mail).
  // Usar 404 (não 403) quando não pertence, para não vazar a existência do pedido.
  const { rows: orderRows } = await db.execute({
    sql: `SELECT id, code, status, total_cents, tracking_code,
                 customer_name, customer_phone, customer_email,
                 shipping_address, created_at, paid_at, channel
          FROM orders WHERE id = ? AND customer_email = ?
          LIMIT 1`,
    args: [id, email] as InArgs,
  });

  if (orderRows.length === 0) {
    return NextResponse.json({ error: "Pedido não encontrado" }, { status: 404 });
  }

  const o = orderRows[0] as unknown as Record<string, unknown>;

  // Itens do pedido
  const { rows: itemRows } = await db.execute({
    sql: `SELECT product_id, product_name, unit, quantity, unit_cents, variant_label
          FROM order_items WHERE order_id = ?`,
    args: [String(o.id)] as InArgs,
  });

  const items = (itemRows as unknown[]).map((r) => {
    const x = r as unknown as Record<string, unknown>;
    return {
      productId: String(x.product_id),
      productName: String(x.product_name),
      unit: String(x.unit),
      quantity: Number(x.quantity),
      unitCents: Number(x.unit_cents),
      variantLabel: String(x.variant_label ?? ""),
    };
  });

  return NextResponse.json({
    id: String(o.id),
    code: String(o.code),
    status: String(o.status),
    totalCents: Number(o.total_cents),
    trackingCode: String(o.tracking_code ?? ""),
    customerName: String(o.customer_name ?? ""),
    customerPhone: String(o.customer_phone ?? ""),
    customerEmail: String(o.customer_email ?? ""),
    shippingAddress: String(o.shipping_address ?? ""),
    createdAt: String(o.created_at),
    paidAt: o.paid_at ? String(o.paid_at) : null,
    channel: String(o.channel),
    items,
  });
}
