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
    sql: `SELECT id, product_id, created_at
          FROM user_favorites WHERE user_id = ?
          ORDER BY created_at DESC`,
    args: [userId] as InArgs,
  });

  const favorites = (rows as unknown[]).map((r) => {
    const x = r as unknown as Record<string, unknown>;
    return {
      id: String(x.id),
      productId: String(x.product_id),
      createdAt: String(x.created_at),
    };
  });

  return NextResponse.json({ favorites });
}

export async function POST(req: Request) {
  if (!(await isClient())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { productId } = body;

    if (!productId) {
      return NextResponse.json({ error: "Produto é obrigatório" }, { status: 400 });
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

    const { rows: existing } = await db.execute({
      sql: "SELECT id FROM user_favorites WHERE user_id = ? AND product_id = ?",
      args: [userId, productId] as InArgs,
    });

    if (existing.length > 0) {
      return NextResponse.json({ error: "Produto já está nos favoritos" }, { status: 400 });
    }

    await db.execute({
      sql: `INSERT INTO user_favorites (id, user_id, product_id, created_at)
            VALUES (?, ?, ?, ?)`,
      args: [id, userId, productId, now] as InArgs,
    });

    return NextResponse.json({ ok: true, favoriteId: id });
  } catch (err) {
    console.error("Erro ao adicionar favorito:", err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  if (!(await isClient())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");

    if (!productId) {
      return NextResponse.json({ error: "Produto é obrigatório" }, { status: 400 });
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
      sql: `DELETE FROM user_favorites WHERE user_id = ? AND product_id = ?`,
      args: [userId, productId] as InArgs,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Erro ao remover favorito:", err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
