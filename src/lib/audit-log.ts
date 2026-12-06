import { type InArgs } from "@libsql/client";
import "server-only";
import { getDb } from "@/lib/db";

export async function logAudit({
  action,
  targetId = "",
  details = "",
  ip = "unknown",
}: {
  action: string;
  targetId?: string;
  details?: string;
  ip?: string;
}) {
  const db = await getDb();
  await db.execute(
    `INSERT INTO audit_logs (action, target_id, details, ip, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [action, targetId, details, ip, new Date().toISOString()],
  );
}

export async function getAuditLogs({ limit = 50 }: { limit?: number } = {}) {
  const db = await getDb();
  const res = await db.execute(
    `SELECT id, action, target_id, details, ip, created_at
     FROM audit_logs
     ORDER BY created_at DESC
     LIMIT ?`,
    [limit],
  );
  return (res.rows as unknown[]).map((r) => {
    const x = r as unknown as Record<string, unknown>;
    return {
      id: Number(x.id),
      action: String(x.action),
      targetId: String(x.target_id ?? ""),
      details: String(x.details ?? ""),
      ip: String(x.ip ?? ""),
      createdAt: String(x.created_at),
    };
  });
}
