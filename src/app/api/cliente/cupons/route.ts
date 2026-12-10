import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isClient, getEmailFromToken } from "@/lib/auth-client";
import { getDb } from "@/lib/db";
import type { InArgs } from "@libsql/client";

export async function GET() {
  if (!(await isClient())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const token = (await cookies()).get("__Host-client_session")?.value;
  const email = getEmailFromToken(token);

  if (!email) {
    return NextResponse.json({ error: "Sessão inválida" }, { status: 401 });
  }

  const db = await getDb();
  const { rows: userRows } = await db.execute({
    sql: "SELECT id FROM users WHERE email = ?",
    args: [email] as InArgs,
  });

  if (userRows.length === 0) {
    return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 });
  }

  const userId = String(userRows[0].id);

  const { rows } = await db.execute({
    sql: `SELECT uc.id, uc.coupon_code, uc.used, uc.created_at,
                 c.type, c.value_cents, c.min_subtotal_cents, c.max_uses, c.expires_at
          FROM user_coupons uc
          LEFT JOIN coupons c ON uc.coupon_code = c.code
          WHERE uc.user_id = ?
          ORDER BY uc.created_at DESC`,
    args: [userId] as InArgs,
  });

  const coupons = (rows as unknown[]).map((r) => {
    const x = r as unknown as Record<string, unknown>;
    return {
      id: String(x.id),
      code: String(x.coupon_code),
      type: String(x.type ?? ''),
      valueCents: Number(x.value_cents ?? 0),
      minSubtotalCents: Number(x.min_subtotal_cents ?? 0),
      maxUses: x.max_uses ? Number(x.max_uses) : null,
      expiresAt: x.expires_at ? String(x.expires_at) : null,
      used: Number(x.used) === 1,
      createdAt: String(x.created_at),
    };
  });

  return NextResponse.json({ coupons });
}
