import "server-only";
import { getDb } from "@/lib/db";
import type { InArgs } from "@libsql/client";
import { randomBytes } from "node:crypto";

export interface SupportTicket {
  id: string;
  user_id: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export async function createSupportTicket(
  userId: string,
  subject: string,
  message: string
): Promise<{ ok: boolean; error?: string; ticketId?: string }> {
  const db = await getDb();
  const id = randomBytes(10).toString("hex");
  const now = new Date().toISOString();

  try {
    await db.execute({
      sql: `INSERT INTO support_tickets (id, user_id, subject, message, status, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [id, userId, subject, message, "aberto", now, now] as InArgs,
    });
    return { ok: true, ticketId: id };
  } catch (err) {
    return { ok: false, error: "Erro ao criar ticket" };
  }
}

export async function getSupportTickets(
  userId: string
): Promise<SupportTicket[]> {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: `SELECT id, user_id, subject, message, status, created_at, updated_at
          FROM support_tickets WHERE user_id = ?
          ORDER BY created_at DESC`,
    args: [userId] as InArgs,
  });
  return (rows as unknown[]).map((r) => {
    const x = r as unknown as Record<string, unknown>;
    return {
      id: String(x.id),
      user_id: String(x.user_id),
      subject: String(x.subject),
      message: String(x.message),
      status: String(x.status),
      created_at: String(x.created_at),
      updated_at: String(x.updated_at),
    };
  });
}

export async function getAllSupportTickets(): Promise<SupportTicket[]> {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: `SELECT id, user_id, subject, message, status, created_at, updated_at
          FROM support_tickets ORDER BY created_at DESC`,
    args: [],
  });
  return (rows as unknown[]).map((r) => {
    const x = r as unknown as Record<string, unknown>;
    return {
      id: String(x.id),
      user_id: String(x.user_id),
      subject: String(x.subject),
      message: String(x.message),
      status: String(x.status),
      created_at: String(x.created_at),
      updated_at: String(x.updated_at),
    };
  });
}

export async function updateTicketStatus(
  ticketId: string,
  status: string
): Promise<{ ok: boolean; error?: string }> {
  const db = await getDb();
  const now = new Date().toISOString();

  try {
    await db.execute({
      sql: `UPDATE support_tickets SET status = ?, updated_at = ? WHERE id = ?`,
      args: [status, now, ticketId] as InArgs,
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: "Erro ao atualizar ticket" };
  }
}

export async function getTicketById(
  ticketId: string
): Promise<SupportTicket | null> {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: `SELECT id, user_id, subject, message, status, created_at, updated_at
          FROM support_tickets WHERE id = ?`,
    args: [ticketId] as InArgs,
  });
  const row = rows[0] as unknown as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    subject: String(row.subject),
    message: String(row.message),
    status: String(row.status),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}
