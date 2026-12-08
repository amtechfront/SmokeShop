import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import fs from "node:fs";
import path from "node:path";

export interface SecurityEvent {
  id?: string;
  timestamp?: string;
  eventType: string;
  path: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  metadata?: Record<string, string | number | boolean>;
}

const EVENTS_FILE = "data/security-incidents.json";
const INCIDENT_COOKIE = "__Host-incident_session";
const INCIDENT_MS = 24 * 60 * 60 * 1000; // 24h

function sanitize(value: unknown): string {
  if (value === undefined || value === null) return "";
  const s = String(value);
  return s.replace(/[\r\n\t]/g, " ").slice(0, 500);
}

export { sanitize };

function ensureDataDir(): void {
  const dir = path.dirname(EVENTS_FILE);
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(EVENTS_FILE)) {
      fs.writeFileSync(EVENTS_FILE, JSON.stringify([], null, 2));
    }
  } catch {
    // Em ambiente serverless (Vercel) o sistema de arquivos é somente-leitura.
    // O rate limit e os logs de segurança continuam funcionando em memória
    // apenas para esta instância; o arquivo JSON não será persistido.
  }
}

export async function logSecurityEvent(event: SecurityEvent): Promise<void> {
    
  ensureDataDir();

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

  try {
    const data = JSON.parse(fs.readFileSync(EVENTS_FILE, "utf-8"));
    data.push(entry);
    if (data.length > 1000) data.splice(0, data.length - 1000);
    fs.writeFileSync(EVENTS_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Erro ao gravar evento de seguranca:", err);
  }
}

export async function getSecurityEvents(limit = 100): Promise<SecurityEvent[]> {
  
  ensureDataDir();

  try {
    const data = JSON.parse(fs.readFileSync(EVENTS_FILE, "utf-8"));
    return data.slice(-limit).reverse();
  } catch {
    return [];
  }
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

/**
 * Retorna TODOS os eventos de segurança (sem limite de 1000).
 */
export async function getAllSecurityEvents(): Promise<SecurityEvent[]> {
  ensureDataDir();
  try {
    const data = JSON.parse(fs.readFileSync(EVENTS_FILE, "utf8"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

/**
 * Remove eventos de segurança com mais de `dias` dias.
 * Retorna a quantidade removida.
 */
export async function clearOldSecurityEvents(days: number): Promise<number> {
  ensureDataDir();
  try {
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    const data = JSON.parse(fs.readFileSync(EVENTS_FILE, "utf8"));
    if (!Array.isArray(data)) return 0;

    const before = data.length;
    const filtered = data.filter((e: SecurityEvent) => {
      if (!e.timestamp) return true;
      return new Date(e.timestamp).getTime() > cutoff;
    });

    if (filtered.length < before) {
      fs.writeFileSync(EVENTS_FILE, JSON.stringify(filtered, null, 2));
    }
    return before - filtered.length;
  } catch {
    return 0;
  }
}

/**
 * Remove um evento de segurança específico pelo ID.
 */
export async function deleteSecurityEvent(id: string): Promise<boolean> {
  ensureDataDir();
  try {
    const data = JSON.parse(fs.readFileSync(EVENTS_FILE, "utf8"));
    if (!Array.isArray(data)) return false;

    const before = data.length;
    const filtered = data.filter((e: SecurityEvent) => e.id !== id);

    if (filtered.length < before) {
      fs.writeFileSync(EVENTS_FILE, JSON.stringify(filtered, null, 2));
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Exporta eventos de segurança no formato solicitado ("json" ou "csv").
 */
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
