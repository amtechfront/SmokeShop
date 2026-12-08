import "server-only";
import fs from "node:fs";
import path from "node:path";
import { recordFailedAttempt, isIpBanned } from "@/lib/ip-ban";
import { setStoreEntry, clearExpiredStoreEntries } from "@/lib/rate-limit-store";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

// Cache em memória para leitura rápida durante a execução do processo.
// É carregado do store persistente ao iniciar e mantido sincronizado com ele
// a cada operação, de forma que um reinício do servidor não zerá os contadores
// (achado Medium do pentest: rate limit em memória perdido em restart).
const memoryStore = new Map<string, RateLimitEntry>();
const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 60;

// Popula o cache a partir do disco (ignora erros de leitura, começa vazio).
const RATE_LIMIT_FILE = path.resolve(process.cwd(), "data", "rate-limit.json");
try {
  const raw = fs.readFileSync(RATE_LIMIT_FILE, "utf8");
  const parsed = JSON.parse(raw);
  if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
    for (const [ip, entry] of Object.entries(parsed as Record<string, RateLimitEntry>)) {
      memoryStore.set(ip, entry);
    }
  }
} catch {
  // começa vazio se não houver arquivo ainda
}

// Headers injetados apenas por proxies confiáveis (Vercel, Cloudflare).
// O cliente NÃO pode falsificar esses headers quando a aplicação está atrás
// desses proxies, porque o proxy sobrescreve ou ignora o valor enviado pelo cliente.
const TRUSTED_HEADERS = ["x-vercel-ip", "cf-connecting-ip", "x-real-ip"];

function getIdentifier(reqHeaders: Headers): string {
  // 1. Proxies confiáveis (não spoofáveis pelo cliente quando atrás deles)
  for (const header of TRUSTED_HEADERS) {
    const value = reqHeaders.get(header);
    if (value) {
      const first = value.split(",")[0]?.trim();
      if (first) return first;
    }
  }

  // 2. x-forwarded-for é spoofável pelo cliente. Só usamos como fallback
  //    quando não há proxy confiável na frente da aplicação.
  const forwarded = reqHeaders.get("x-forwarded-for");
  if (forwarded) {
    return "forwarded:" + forwarded.split(",")[0]?.trim();
  }

  return "unknown";
}

export function getClientIp(reqHeaders: Headers): string {
  return getIdentifier(reqHeaders);
}

export function rateLimit(reqHeaders: Headers): {
  ok: boolean;
  remaining: number;
  resetAt: number;
  ip: string;
  banned: boolean;
  banRemainingMs?: number;
  banReason?: string;
} {
  const ip = getIdentifier(reqHeaders);
  const ban = isIpBanned(ip);
  if (ban.banned) {
    return {
      ok: false,
      remaining: 0,
      resetAt: Date.now() + (ban.remainingMs ?? 0),
      ip,
      banned: true,
      banRemainingMs: ban.remainingMs,
      banReason: ban.reason,
    };
  }
  const now = Date.now();
  const entry = memoryStore.get(ip);
  if (!entry || now > entry.resetAt) {
    const fresh = { count: 1, resetAt: now + WINDOW_MS };
    memoryStore.set(ip, fresh);
    setStoreEntry(ip, fresh);
    return { ok: true, remaining: MAX_REQUESTS - 1, resetAt: now + WINDOW_MS, ip, banned: false };
  }
  if (entry.count >= MAX_REQUESTS) {
    const banResult = recordFailedAttempt(ip, "rate_limit_exceeded");
    return {
      ok: false,
      remaining: 0,
      resetAt: entry.resetAt,
      ip,
      banned: banResult.banned,
      banRemainingMs: banResult.remainingMs,
      banReason: banResult.banned ? "Muitas tentativas. IP bloqueado temporariamente por 5 minutos." : undefined,
    };
  }
  entry.count++;
  setStoreEntry(ip, entry);
  return { ok: true, remaining: MAX_REQUESTS - entry.count, resetAt: entry.resetAt, ip, banned: false };
}

export function rateLimitKey(key: string): { ok: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = memoryStore.get(key);
  if (!entry || now > entry.resetAt) {
    const fresh = { count: 1, resetAt: now + WINDOW_MS };
    memoryStore.set(key, fresh);
    setStoreEntry(key, fresh);
    return { ok: true, remaining: MAX_REQUESTS - 1, resetAt: now + WINDOW_MS };
  }
  if (entry.count >= MAX_REQUESTS) {
    return { ok: false, remaining: 0, resetAt: entry.resetAt };
  }
  entry.count++;
  setStoreEntry(key, entry);
  return { ok: true, remaining: MAX_REQUESTS - entry.count, resetAt: entry.resetAt };
}

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of memoryStore.entries()) {
    if (now > entry.resetAt) memoryStore.delete(key);
  }
  clearExpiredStoreEntries(now);
}, WINDOW_MS);
