import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { recordFailedAttempt, isIpBanned } from "@/lib/ip-ban";
import { getClientIp } from "@/lib/client-ip";

interface RateLimitResult {
  ok: boolean;
  remaining: number;
  resetAt: number;
  ip: string;
  banned: boolean;
  banRemainingMs?: number;
  banReason?: string;
}

// Fallback em memória para desenvolvimento sem Upstash
const memoryStore = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 60;

let ratelimit: Ratelimit | null = null;
let useFallback = false;

try {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    const redis = new Redis({ url, token });
    ratelimit = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(MAX_REQUESTS, "60 s"),
      prefix: "smokeshop:ratelimit:geral",
    });
  } else {
    useFallback = true;
  }
} catch {
  useFallback = true;
}

export async function rateLimit(reqHeaders: Headers): Promise<RateLimitResult> {
  const ip = getClientIp(reqHeaders);

  const ban = await isIpBanned(ip);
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

  if (useFallback || !ratelimit) {
    // Fallback em memória (desenvolvimento local sem Upstash)
    const now = Date.now();
    const entry = memoryStore.get(ip);
    if (!entry || now > entry.resetAt) {
      const fresh = { count: 1, resetAt: now + WINDOW_MS };
      memoryStore.set(ip, fresh);
      return { ok: true, remaining: MAX_REQUESTS - 1, resetAt: now + WINDOW_MS, ip, banned: false };
    }
    if (entry.count >= MAX_REQUESTS) {
      const banResult = await recordFailedAttempt(ip, "rate_limit_exceeded");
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
    memoryStore.set(ip, entry);
    return { ok: true, remaining: MAX_REQUESTS - entry.count, resetAt: entry.resetAt, ip, banned: false };
  }

  // Upstash Redis (produção)
  try {
    const result = await ratelimit.limit(ip);
    if (!result.success) {
      const banResult = await recordFailedAttempt(ip, "rate_limit_exceeded");
      return {
        ok: false,
        remaining: 0,
        resetAt: result.reset,
        ip,
        banned: banResult.banned,
        banRemainingMs: banResult.remainingMs,
        banReason: banResult.banned ? "Muitas tentativas. IP bloqueado temporariamente por 5 minutos." : undefined,
      };
    }
    return {
      ok: true,
      remaining: result.remaining,
      resetAt: result.reset,
      ip,
      banned: false,
    };
  } catch (err) {
    console.error("Erro no rate limit Upstash (geral):", err);
    // Em produção, se o Redis falhar, deixe passar para nao bloquear usuarios legítimos
    return { ok: true, remaining: MAX_REQUESTS - 1, resetAt: Date.now() + WINDOW_MS, ip, banned: false };
  }
}

export async function rateLimitKey(key: string): Promise<{ ok: boolean; remaining: number; resetAt: number }> {
  const now = Date.now();

  if (useFallback || !ratelimit) {
    const entry = memoryStore.get(key);
    if (!entry || now > entry.resetAt) {
      const fresh = { count: 1, resetAt: now + WINDOW_MS };
      memoryStore.set(key, fresh);
      return { ok: true, remaining: MAX_REQUESTS - 1, resetAt: now + WINDOW_MS };
    }
    if (entry.count >= MAX_REQUESTS) {
      return { ok: false, remaining: 0, resetAt: entry.resetAt };
    }
    entry.count++;
    memoryStore.set(key, entry);
    return { ok: true, remaining: MAX_REQUESTS - entry.count, resetAt: entry.resetAt };
  }

  try {
    const result = await ratelimit.limit(key);
    return {
      ok: result.success,
      remaining: result.remaining,
      resetAt: Number(result.reset),
    };
  } catch (err) {
    console.error("Erro no rate limit Upstash (key):", err);
    return { ok: true, remaining: MAX_REQUESTS - 1, resetAt: now + WINDOW_MS };
  }
}
