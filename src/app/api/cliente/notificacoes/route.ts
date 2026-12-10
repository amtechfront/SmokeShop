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
    sql: `SELECT id, title, message, read, created_at
          FROM user_notifications WHERE user_id = ?
          ORDER BY created_at DESC`,
    args: [userId] as InArgs,
  });

  const notifications = (rows as unknown[]).map((r) => {
    const x = r as unknown as Record<string, unknown>;
    return {
      id: String(x.id),
      title: String(x.title),
      message: String(x.message),
      read: Number(x.read) === 1,
      created_at: String(x.created_at),
    };
  });

  return NextResponse.json({ notifications });
}

export async function PUT(req: Request) {
  if (!(await isClient())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { notificationId, read } = body;

    if (!notificationId || read === undefined) {
      return NextResponse.json({ error: "Parâmetros obrigatórios" }, { status: 400 });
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

    await db.execute({
      sql: `UPDATE user_notifications SET read = ? WHERE id = ? AND user_id = ?`,
      args: [read ? 1 : 0, notificationId, userId] as InArgs,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Erro ao atualizar notificação:", err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
