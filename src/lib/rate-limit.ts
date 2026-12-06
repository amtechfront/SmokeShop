import { headers } from "next/headers";
import { recordFailedAttempt, isIpBanned } from "@/lib/ip-ban";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();
const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 10;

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
  const entry = store.get(ip);
  if (!entry || now > entry.resetAt) {
    store.set(ip, { count: 1, resetAt: now + WINDOW_MS });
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
  return { ok: true, remaining: MAX_REQUESTS - entry.count, resetAt: entry.resetAt, ip, banned: false };
}

export function rateLimitKey(key: string): { ok: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = store.get(key);
  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { ok: true, remaining: MAX_REQUESTS - 1, resetAt: now + WINDOW_MS };
  }
  if (entry.count >= MAX_REQUESTS) {
    return { ok: false, remaining: 0, resetAt: entry.resetAt };
  }
  entry.count++;
  return { ok: true, remaining: MAX_REQUESTS - entry.count, resetAt: entry.resetAt };
}

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (now > entry.resetAt) store.delete(key);
  }
}, WINDOW_MS);
