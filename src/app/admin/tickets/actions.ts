"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import type { InArgs } from "@libsql/client";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { logAudit } from "@/lib/audit-log";
import { getClientIp } from "@/lib/client-ip";
import { isTicketStatus } from "@/lib/tickets";

/** O admin responde um ticket: grava a resposta, marca como "respondido" e avisa o cliente. */
export async function replyTicketAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const message = String(formData.get("message") ?? "").trim();

  if (!id) redirect("/admin/tickets?erro=sem-id");
  if (!message || message.length > 2000) redirect(`/admin/tickets/${id}?erro=mensagem`);

  const db = await getDb();
  const { rows } = await db.execute({
    sql: "SELECT id, user_id, subject FROM support_tickets WHERE id = ?",
    args: [id] as InArgs,
  });
  const ticket = rows[0] as unknown as Record<string, unknown> | undefined;
  if (!ticket) redirect("/admin/tickets?erro=nao-encontrado");

  const now = new Date().toISOString();
  await db.batch(
    [
      {
        sql: `INSERT INTO ticket_replies (id, ticket_id, author, message, created_at)
              VALUES (?, ?, 'admin', ?, ?)`,
        args: [randomBytes(10).toString("hex"), id, message, now] as InArgs,
      },
      {
        sql: "UPDATE support_tickets SET status = 'respondido', updated_at = ? WHERE id = ?",
        args: [now, id] as InArgs,
      },
      {
        sql: `INSERT INTO user_notifications (id, user_id, title, message, read, created_at)
              VALUES (?, ?, ?, ?, 0, ?)`,
        args: [
          randomBytes(10).toString("hex"),
          String(ticket.user_id),
          "Seu ticket foi respondido",
          `A loja respondeu seu ticket "${String(ticket.subject)}". Abra a área do cliente para ver.`,
          now,
        ] as InArgs,
      },
    ],
    "write"
  );

  try {
    await logAudit({
      action: "ticket_replied",
      targetId: id,
      details: JSON.stringify({ subject: String(ticket.subject) }),
      ip: getClientIp(await headers()),
    });
  } catch {
    // Falha de auditoria não deve impedir a resposta.
  }

  redirect(`/admin/tickets/${id}?ok=respondido`);
}

/** Muda o status do ticket (aberto, respondido ou fechado). */
export async function setTicketStatusAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = formData.get("status");

  if (!id) redirect("/admin/tickets?erro=sem-id");
  if (!isTicketStatus(status)) redirect(`/admin/tickets/${id}?erro=status`);

  const db = await getDb();
  const result = await db.execute({
    sql: "UPDATE support_tickets SET status = ?, updated_at = ? WHERE id = ?",
    args: [status, new Date().toISOString(), id] as InArgs,
  });
  if (result.rowsAffected === 0) redirect("/admin/tickets?erro=nao-encontrado");

  try {
    await logAudit({
      action: "ticket_status_changed",
      targetId: id,
      details: status,
      ip: getClientIp(await headers()),
    });
  } catch {
    // Falha de auditoria não deve impedir a mudança.
  }

  redirect(`/admin/tickets/${id}?ok=status`);
}
