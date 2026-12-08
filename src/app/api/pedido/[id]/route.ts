import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { getDb } from "@/lib/db";
import type { InArgs } from "@libsql/client";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let rl;
  try {
    rl = rateLimit(req.headers);
  } catch {
    rl = { ok: true, remaining: 0, resetAt: 0, ip: "unknown", banned: false };
  }
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Muitas requisições. Tente novamente em 1 minuto.", banned: rl.banned },
      { status: 429 },
    );
  }

  const { id } = await params;

  try {
    const db = await getDb();
    const result = await db.execute({
      sql: `SELECT id, code, status, customer_name, customer_phone, customer_email,
                   shipping_address, total_cents, paid_at, channel, created_at
            FROM orders WHERE id = ?`,
      args: [id] as InArgs,
    });

    const row = result.rows[0] as unknown as Record<string, unknown> | undefined;
    if (!row) {
      return NextResponse.json({ error: "Pedido não encontrado" }, { status: 404 });
    }

    return NextResponse.json({
      id: String(row.id),
      code: String(row.code),
      status: String(row.status),
      customerName: row.customer_name ? String(row.customer_name) : null,
      customerPhone: row.customer_phone ? String(row.customer_phone) : null,
      customerEmail: row.customer_email ? String(row.customer_email) : null,
      shippingAddress: row.shipping_address ? String(row.shipping_address) : null,
      totalCents: row.total_cents ? Number(row.total_cents) : 0,
      paidAt: row.paid_at ? String(row.paid_at) : null,
      channel: String(row.channel),
      createdAt: String(row.created_at),
    });
  } catch (err) {
    console.error("Erro ao buscar pedido:", err);
    return NextResponse.json(
      { error: "Não foi possível buscar o pedido." },
      { status: 500 },
    );
  }
}
