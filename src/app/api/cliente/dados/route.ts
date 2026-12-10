import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isClient, getEmailFromToken } from "@/lib/auth-client";
import { getDb } from "@/lib/db";
import type { InArgs } from "@libsql/client";

const COOKIE = "__Host-client_session";

export async function GET() {
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(COOKIE)?.value;
  
  // Debug temporário
  console.log("DEBUG cookie:", rawCookie?.substring(0, 50) + "...");
  console.log("DEBUG cookieExists:", Boolean(rawCookie));
  
  const parts = rawCookie?.split(".") ?? [];
  console.log("DEBUG parts:", parts.length, parts.map((p, i) => `p${i}=${p?.substring(0, 30)}...`));
  
  const emailEncoded = parts[0] ?? "";
  const expStr = parts[1] ?? "";
  const sig = parts[2] ?? "";
  const exp = Number(expStr);
  const now = Date.now();
  
  if (!(await isClient())) {
    return NextResponse.json({ 
      error: "Não autorizado", 
      debug: { 
        hasCookie: Boolean(rawCookie), 
        cookieLen: rawCookie?.length,
        partsCount: parts.length,
        emailEncoded: emailEncoded?.substring(0, 30),
        exp: exp,
        now: now,
        expValid: exp > now,
        hasSig: Boolean(sig),
        sigLen: sig?.length
      } 
    }, { status: 401 });
  }

  const token = (await cookies()).get("__Host-client_session")?.value;
  const email = getEmailFromToken(token);

  if (!email) {
    return NextResponse.json({ error: "Sessão inválida" }, { status: 401 });
  }

  const db = await getDb();
  const { rows } = await db.execute({
    sql: "SELECT id, name, email, whatsapp FROM users WHERE email = ?",
    args: [email] as InArgs,
  });

  const row = rows[0] as unknown as Record<string, unknown> | undefined;
  if (!row) {
    return NextResponse.json({ error: "Cliente não encontrado" }, { status: 404 });
  }

  const cliente = {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    whatsapp: String(row.whatsapp ?? ""),
  };

  // Buscar pedidos do cliente
  const { rows: orderRows } = await db.execute({
    sql: `SELECT id, code, status, total_cents, paid_at, channel, created_at
          FROM orders WHERE customer_email = ?
          ORDER BY created_at DESC`,
    args: [email] as InArgs,
  });

  const pedidos = (orderRows as unknown[]).map((r) => {
    const x = r as unknown as Record<string, unknown>;
    return {
      id: String(x.id),
      code: String(x.code),
      status: String(x.status),
      totalCents: Number(x.total_cents),
      paidAt: x.paid_at ? String(x.paid_at) : null,
      channel: String(x.channel),
      createdAt: String(x.created_at),
    };
  });

  // Buscar tickets de suporte
  const { rows: ticketRows } = await db.execute({
    sql: `SELECT id, subject, message, status, created_at, updated_at
          FROM support_tickets WHERE user_id = ?
          ORDER BY created_at DESC`,
    args: [String(row.id)] as InArgs,
  });

  const tickets = (ticketRows as unknown[]).map((r) => {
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

  return NextResponse.json({ cliente, pedidos, tickets });
}

export async function PUT(req: Request) {
  if (!(await isClient())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const token = (await cookies()).get("__Host-client_session")?.value;
    const email = getEmailFromToken(token);
    if (!email) {
      return NextResponse.json({ error: "Sessão inválida" }, { status: 401 });
    }

    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const whatsapp = String(body.whatsapp ?? "").trim();

    if (!name) {
      return NextResponse.json({ error: "Nome é obrigatório" }, { status: 400 });
    }

    const db = await getDb();
    await db.execute({
      sql: `UPDATE users SET name = ?, whatsapp = ? WHERE email = ?`,
      args: [name, whatsapp, email] as InArgs,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Erro ao atualizar dados:", err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
