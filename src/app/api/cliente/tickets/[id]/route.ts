import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import type { InArgs } from "@libsql/client";
import { isClient, getEmailFromToken } from "@/lib/auth-client";
import { getDb } from "@/lib/db";

// O cliente responde um ticket dele. Ticket fechado não aceita resposta.
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await isClient())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const { id } = await ctx.params;
    const body = await req.json();
    const message = String(body?.message ?? "").trim();

    if (!message) {
      return NextResponse.json({ error: "Escreva uma mensagem" }, { status: 400 });
    }
    if (message.length > 2000) {
      return NextResponse.json({ error: "Mensagem muito longa (máximo 2000 letras)" }, { status: 400 });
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

    // Só enxerga e responde ticket que é dele
    const { rows: ticketRows } = await db.execute({
      sql: "SELECT id, status FROM support_tickets WHERE id = ? AND user_id = ?",
      args: [id, userId] as InArgs,
    });
    if (ticketRows.length === 0) {
      return NextResponse.json({ error: "Ticket não encontrado" }, { status: 404 });
    }
    if (String(ticketRows[0].status) === "fechado") {
      return NextResponse.json({ error: "Este ticket foi fechado" }, { status: 409 });
    }

    const now = new Date().toISOString();
    await db.batch(
      [
        {
          sql: `INSERT INTO ticket_replies (id, ticket_id, author, message, created_at)
                VALUES (?, ?, 'cliente', ?, ?)`,
          args: [randomBytes(10).toString("hex"), id, message, now] as InArgs,
        },
        {
          sql: "UPDATE support_tickets SET status = 'aberto', updated_at = ? WHERE id = ?",
          args: [now, id] as InArgs,
        },
      ],
      "write"
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Erro ao responder ticket:", err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
