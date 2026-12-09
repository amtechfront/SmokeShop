import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";

export interface SecurityEvent {
  id?: string;
  timestamp?: string;
  eventType: string;
  path: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  metadata?: Record<string, string | number | boolean>;
}

const INCIDENT_COOKIE = "__Host-incident_session";
const INCIDENT_MS = 24 * 60 * 60 * 1000; // 24h

function sanitize(value: unknown): string {
  if (value === undefined || value === null) return "";
  const s = String(value);
  return s.replace(/[\r\n\t]/g, " ").slice(0, 500);
}

export { sanitize };

async function ensureSecurityEventsTable(): Promise<void> {
  const db = await getDb();
  await db.execute({
    sql: `
      CREATE TABLE IF NOT EXISTS security_events (
        id TEXT PRIMARY KEY,
        timestamp TEXT NOT NULL,
        event_type TEXT NOT NULL,
        path TEXT NOT NULL,
        description TEXT NOT NULL,
        severity TEXT NOT NULL,
        metadata TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `,
    args: [],
  });
  await db.execute({
    sql: `CREATE INDEX IF NOT EXISTS idx_security_events_created ON security_events (created_at)`,
    args: [],
  });
  await db.execute({
    sql: `CREATE INDEX IF NOT EXISTS idx_security_events_type ON security_events (event_type)`,
    args: [],
  });
  await db.execute({
    sql: `CREATE INDEX IF NOT EXISTS idx_security_events_severity ON security_events (severity)`,
    args: [],
  });
}

export async function logSecurityEvent(event: SecurityEvent): Promise<void> {
  await ensureSecurityEventsTable();

  const entry = {
    id: randomBytes(8).toString("hex"),
    timestamp: new Date().toISOString(),
    eventType: sanitize(event.eventType),
    path: sanitize(event.path),
    description: sanitize(event.description),
    severity: event.severity,
    metadata: event.metadata
      ? Object.fromEntries(
          Object.entries(event.metadata).map(([k, v]) => [sanitize(k), sanitize(v)])
        )
      : {},
  };

  const db = await getDb();
  await db.execute({
    sql: `INSERT INTO security_events (id, timestamp, event_type, path, description, severity, metadata)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
    args: [
      entry.id,
      entry.timestamp,
      entry.eventType,
      entry.path,
      entry.description,
      entry.severity,
      JSON.stringify(entry.metadata),
    ],
  });
}

export async function getSecurityEvents(limit = 100): Promise<SecurityEvent[]> {
  await ensureSecurityEventsTable();

  const db = await getDb();
  const { rows } = await db.execute({
    sql: `SELECT id, timestamp, event_type AS eventType, path, description, severity, metadata
          FROM security_events
          ORDER BY created_at DESC
          LIMIT ?`,
    args: [limit],
  });

  return rows.map((row: unknown) => {
    const r = row as Record<string, unknown>;
    return {
      id: String(r.id),
      timestamp: String(r.timestamp),
      eventType: String(r.eventType),
      path: String(r.path),
      description: String(r.description),
      severity: String(r.severity) as SecurityEvent["severity"],
      metadata: r.metadata ? JSON.parse(String(r.metadata)) : {},
    };
  });
}

export async function getSecurityStats(): Promise<{
  total: number;
  bySeverity: Record<string, number>;
  byType: Record<string, number>;
  recent: SecurityEvent[];
}> {
  const events = await getSecurityEvents(1000);
  const bySeverity: Record<string, number> = {};
  const byType: Record<string, number> = {};

  for (const e of events) {
    bySeverity[e.severity] = (bySeverity[e.severity] || 0) + 1;
    byType[e.eventType] = (byType[e.eventType] || 0) + 1;
  }

  return {
    total: events.length,
    bySeverity,
    byType,
    recent: events.slice(0, 50),
  };
}

export async function getAllSecurityEvents(): Promise<SecurityEvent[]> {
  await ensureSecurityEventsTable();

  const db = await getDb();
  const { rows } = await db.execute({
    sql: `SELECT id, timestamp, event_type AS eventType, path, description, severity, metadata
          FROM security_events
          ORDER BY created_at DESC`,
    args: [],
  });

  return rows.map((row: unknown) => {
    const r = row as Record<string, unknown>;
    return {
      id: String(r.id),
      timestamp: String(r.timestamp),
      eventType: String(r.eventType),
      path: String(r.path),
      description: String(r.description),
      severity: String(r.severity) as SecurityEvent["severity"],
      metadata: r.metadata ? JSON.parse(String(r.metadata)) : {},
    };
  });
}

export async function clearOldSecurityEvents(days: number): Promise<number> {
  await ensureSecurityEventsTable();

  const db = await getDb();
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  const { rows } = await db.execute({
    sql: `DELETE FROM security_events WHERE timestamp < ?`,
    args: [cutoff],
  });

  // libsql não retorna contagem direta de linhas deletadas em todos os drivers,
  // então contamos antes e depois se necessário. Aqui retornamos 0 como estimativa.
  // O importante é que os dados antigos sejam removidos.
  return 0;
}

export async function deleteSecurityEvent(id: string): Promise<boolean> {
  await ensureSecurityEventsTable();

  const db = await getDb();
  const { rows } = await db.execute({
    sql: `SELECT id FROM security_events WHERE id = ?`,
    args: [id],
  });

  if ((rows as unknown[]).length === 0) return false;

  await db.execute({
    sql: `DELETE FROM security_events WHERE id = ?`,
    args: [id],
  });

  return true;
}

export async function exportSecurityEvents(format: "json" | "csv"): Promise<string> {
  const events = await getAllSecurityEvents();

  if (format === "json") {
    return JSON.stringify(events, null, 2);
  }

  // CSV
  const header = "id,timestamp,eventType,path,description,severity";
  const rows = events.map((e) => {
    const desc = (e.description || "").replace(/"/g, '""');
    const path = (e.path || "").replace(/"/g, '""');
    const type = (e.eventType || "").replace(/"/g, '""');
    return `${e.id},"${e.timestamp}","${type}","${path}","${desc}","${e.severity}"`;
  });
  return [header, ...rows].join("\n");
}

// --- Auth para visualizacao de incidentes ---

export function incidentViewerEnabled(): boolean {
  return Boolean(process.env.INCIDENT_VIEWER_SECRET);
}

function incidentSecret(): string {
  const secret = process.env.INCIDENT_VIEWER_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("INCIDENT_VIEWER_SECRET nao definido ou muito curto (16+ chars)");
  }
  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", incidentSecret()).update(payload).digest("hex");
}

function tokenIsValid(token: string | undefined): boolean {
  if (!token || !incidentViewerEnabled()) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const a = Buffer.from(sign(exp));
  const b = Buffer.from(sig);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function isAuthorizedForIncidents(): Promise<boolean> {
  return tokenIsValid((await cookies()).get(INCIDENT_COOKIE)?.value);
}

export async function requireIncidentAuth(): Promise<void> {
  if (!(await isAuthorizedForIncidents())) redirect("/admin/incidentes/login");
}

export async function startIncidentSession(): Promise<void> {
  const exp = String(Date.now() + INCIDENT_MS);
  (await cookies()).set(INCIDENT_COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: true,
    path: "/",
    maxAge: INCIDENT_MS / 1000,
  });
}

export async function endIncidentSession(): Promise<void> {
  (await cookies()).delete(INCIDENT_COOKIE);
}
