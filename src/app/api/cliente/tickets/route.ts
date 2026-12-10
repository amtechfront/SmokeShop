import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isClient, getEmailFromToken } from "@/lib/auth-client";
import { getDb } from "@/lib/db";
import type { InArgs } from "@libsql/client";
import { randomBytes } from "node:crypto";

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

  // Buscar o user_id pelo email
  const { rows: userRows } = await db.execute({
    sql: "SELECT id FROM users WHERE email = ?",
    args: [email] as InArgs,
  });

  if (userRows.length === 0) {
    return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 });
  }

  const userId = String(userRows[0].id);

  const { rows } = await db.execute({
    sql: `SELECT id, subject, message, status, created_at, updated_at
          FROM support_tickets WHERE user_id = ?
          ORDER BY created_at DESC`,
    args: [userId] as InArgs,
  });

  const tickets = (rows as unknown[]).map((r) => {
    const x = r as unknown as Record<string, unknown>;
    return {
      id: String(x.id),
      subject: String(x.subject),
      message: String(x.message),
      status: String(x.status),
      created_at: String(x.created_at),
      updated_at: String(x.updated_at),
    };
  });

  return NextResponse.json({ tickets });
}

export async function POST(req: Request) {
  if (!(await isClient())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { subject, message } = body;

    if (!subject || !message) {
      return NextResponse.json(
        { error: "Assunto e mensagem são obrigatórios" },
        { status: 400 }
      );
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
    const id = randomBytes(10).toString("hex");
    const now = new Date().toISOString();

    await db.execute({
      sql: `INSERT INTO support_tickets (id, user_id, subject, message, status, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [id, userId, subject, message, "aberto", now, now] as InArgs,
    });

    return NextResponse.json({ ok: true, ticketId: id });
  } catch (err) {
    console.error("Erro ao criar ticket:", err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
