import type { Client, InArgs } from "@libsql/client";

export interface TicketReply {
  id: string;
  author: "admin" | "cliente";
  message: string;
  created_at: string;
}

export interface TicketWithReplies {
  id: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
  updated_at: string;
  replies: TicketReply[];
}

export const TICKET_STATUS = ["aberto", "respondido", "fechado"] as const;
export type TicketStatus = (typeof TICKET_STATUS)[number];

export function isTicketStatus(v: unknown): v is TicketStatus {
  return typeof v === "string" && (TICKET_STATUS as readonly string[]).includes(v);
}

export const TICKET_LABEL: Record<TicketStatus, string> = {
  aberto: "Aberto",
  respondido: "Respondido",
  fechado: "Fechado",
};

/** Tickets de um cliente, com as respostas de cada um em ordem de data. */
export async function listTicketsWithReplies(db: Client, userId: string): Promise<TicketWithReplies[]> {
  const { rows } = await db.execute({
    sql: `SELECT id, subject, message, status, created_at, updated_at
          FROM support_tickets WHERE user_id = ?
          ORDER BY updated_at DESC`,
    args: [userId] as InArgs,
  });

  const { rows: replyRows } = await db.execute({
    sql: `SELECT r.id, r.ticket_id, r.author, r.message, r.created_at
          FROM ticket_replies r
          JOIN support_tickets t ON t.id = r.ticket_id
          WHERE t.user_id = ?
          ORDER BY r.created_at ASC`,
    args: [userId] as InArgs,
  });

  const porTicket = new Map<string, TicketReply[]>();
  for (const r of replyRows as unknown[]) {
    const x = r as Record<string, unknown>;
    const lista = porTicket.get(String(x.ticket_id)) ?? [];
    lista.push({
      id: String(x.id),
      author: x.author === "admin" ? "admin" : "cliente",
      message: String(x.message),
      created_at: String(x.created_at),
    });
    porTicket.set(String(x.ticket_id), lista);
  }

  return (rows as unknown[]).map((r) => {
    const x = r as Record<string, unknown>;
    const id = String(x.id);
    return {
      id,
      subject: String(x.subject),
      message: String(x.message),
      status: String(x.status),
      created_at: String(x.created_at),
      updated_at: String(x.updated_at),
      replies: porTicket.get(id) ?? [],
    };
  });
}
