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
  const { rows: userRows } = await db.execute({
    sql: "SELECT id FROM users WHERE email = ?",
    args: [email] as InArgs,
  });

  if (userRows.length === 0) {
    return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 });
  }

  const userId = String(userRows[0].id);

  const { rows } = await db.execute({
    sql: `SELECT id, label, rua, numero, complemento, bairro, cidade, uf, cep, is_default
          FROM user_addresses WHERE user_id = ?
          ORDER BY is_default DESC, created_at DESC`,
    args: [userId] as InArgs,
  });

  const addresses = (rows as unknown[]).map((r) => {
    const x = r as unknown as Record<string, unknown>;
    return {
      id: String(x.id),
      label: String(x.label),
      rua: String(x.rua),
      numero: String(x.numero),
      complemento: String(x.complemento ?? ""),
      bairro: String(x.bairro),
      cidade: String(x.cidade),
      uf: String(x.uf),
      cep: String(x.cep),
      is_default: Number(x.is_default) === 1,
    };
  });

  return NextResponse.json({ addresses });
}

export async function POST(req: Request) {
  if (!(await isClient())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { label, rua, numero, complemento, bairro, cidade, uf, cep, is_default } = body;

    if (!rua || !numero || !bairro || !cidade || !uf || !cep) {
      return NextResponse.json({ error: "Preencha todos os campos obrigatórios" }, { status: 400 });
    }

    const token = (await cookies()).get("__Host-client_session")?.value;
    const userEmail = getEmailFromToken(token);

    if (!userEmail) {
      return NextResponse.json({ error: "Sessão inválida" }, { status: 401 });
    }

    const db = await getDb();
    const { rows: userRows } = await db.execute({
      sql: "SELECT id FROM users WHERE email = ?",
      args: [userEmail] as InArgs,
    });

    if (userRows.length === 0) {
      return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 });
    }

    const userId = String(userRows[0].id);
    const id = randomBytes(10).toString("hex");
    const now = new Date().toISOString();

    if (is_default) {
      await db.execute({
        sql: `UPDATE user_addresses SET is_default = 0 WHERE user_id = ?`,
        args: [userId] as InArgs,
      });
    }

    await db.execute({
      sql: `INSERT INTO user_addresses (id, user_id, label, rua, numero, complemento, bairro, cidade, uf, cep, is_default, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [id, userId, label || 'Casa', rua, numero, complemento || '', bairro, cidade, uf, cep, is_default ? 1 : 0, now] as InArgs,
    });

    return NextResponse.json({ ok: true, addressId: id });
  } catch (err) {
    console.error("Erro ao criar endereço:", err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
