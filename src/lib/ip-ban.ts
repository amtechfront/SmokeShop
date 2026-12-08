import "server-only";
import fs from "node:fs";
import path from "node:path";

const BANS_FILE = path.resolve(process.cwd(), "data", "ip-bans.json");
const INCIDENTS_FILE = path.resolve(process.cwd(), "data", "security-incidents.json");

interface BanRecord {
  ip: string;
  bannedAt: number;
  banUntil: number;
  reason: string;
  attempts: number;
}

interface IncidentRecord {
  ts: number;
  eventType: string;
  path: string;
  description: string;
  severity: string;
  metadata: Record<string, unknown>;
}

function ensureDataDir() {
  try {
    fs.mkdirSync(path.dirname(BANS_FILE), { recursive: true });
  } catch {
    // Em ambiente serverless (Vercel) o sistema de arquivos é somente-leitura.
    // Não falhar a operação por causa disso.
  }
}

function loadBans(): BanRecord[] {
  try {
    ensureDataDir();
    const raw = fs.readFileSync(BANS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveBans(bans: BanRecord[]) {
  ensureDataDir();
  fs.writeFileSync(BANS_FILE, JSON.stringify(bans, null, 2));
}

const BAN_MS = 5 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;

export function recordFailedAttempt(ip: string, reason: string): { banned: boolean; remainingMs?: number } {
  const bans = loadBans();
  const now = Date.now();
  const existing = bans.find((b) => b.ip === ip);
  if (existing && now < existing.banUntil) {
    return { banned: true, remainingMs: existing.banUntil - now };
  }
  let attempt = existing ? existing.attempts + 1 : 1;
  let banUntil = 0;
  if (attempt >= MAX_FAILED_ATTEMPTS) {
    banUntil = now + BAN_MS;
    attempt = 0;
  }
  const updated = bans.filter((b) => b.ip !== ip);
  updated.push({ ip, bannedAt: now, banUntil, reason, attempts: attempt });
  saveBans(updated);
  return { banned: banUntil > 0, remainingMs: banUntil > 0 ? BAN_MS : undefined };
}

export function isIpBanned(ip: string): { banned: boolean; remainingMs?: number; reason?: string } {
  const bans = loadBans();
  const now = Date.now();
  const ban = bans.find((b) => b.ip === ip && now < b.banUntil);
  if (!ban) return { banned: false };
  return { banned: true, remainingMs: ban.banUntil - now, reason: ban.reason };
}

export function getAllBans() {
  const bans = loadBans();
  const now = Date.now();
  return bans
    .filter((b) => now < b.banUntil)
    .map((b) => ({
      ip: b.ip,
      reason: b.reason,
      attempts: b.attempts,
      remainingMs: b.banUntil - now,
    }));
}

/**
 * Remove o banimento de um IP específico.
 * Retorna true se o IP foi encontrado e desbanido.
 */
export function unbanIp(ip: string): boolean {
  try {
    const bans = loadBans();
    const before = bans.length;
    const filtered = bans.filter((b) => b.ip !== ip);
    if (filtered.length < before) {
      saveBans(filtered);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function logSecurityEvent(opts: {
  eventType: string;
  path: string;
  description: string;
  severity: string;
  metadata?: Record<string, unknown>;
}) {
  try {
    ensureDataDir();
    let incidents: IncidentRecord[] = [];
    try {
      const raw = fs.readFileSync(INCIDENTS_FILE, "utf8");
      incidents = JSON.parse(raw);
      if (!Array.isArray(incidents)) incidents = [];
    } catch {
      incidents = [];
    }
    incidents.push({
      ts: Date.now(),
      eventType: opts.eventType,
      path: opts.path,
      description: opts.description,
      severity: opts.severity,
      metadata: opts.metadata ?? {},
    });
    if (incidents.length > 1000) incidents = incidents.slice(-1000);
    fs.writeFileSync(INCIDENTS_FILE, JSON.stringify(incidents, null, 2));
  } catch {
    // Falha silenciosa
  }
}
