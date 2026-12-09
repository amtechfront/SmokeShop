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
// Login admin: limite muito rígido - 3 requisições por minuto por IP
const MAX_REQUESTS = 3;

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
      prefix: "smokeshop:ratelimit:login",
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
    const now = Date.now();
    const entry = memoryStore.get(ip);
    if (!entry || now > entry.resetAt) {
      const fresh = { count: 1, resetAt: now + WINDOW_MS };
      memoryStore.set(ip, fresh);
      return { ok: true, remaining: MAX_REQUESTS - 1, resetAt: now + WINDOW_MS, ip, banned: false };
    }
    if (entry.count >= MAX_REQUESTS) {
      const banResult = await recordFailedAttempt(ip, "login_rate_limit_exceeded");
      return {
        ok: false,
        remaining: 0,
        resetAt: entry.resetAt,
        ip,
        banned: banResult.banned,
        banRemainingMs: banResult.remainingMs,
        banReason: banResult.banned ? "Muitas tentativas de login. IP bloqueado temporariamente por 5 minutos." : undefined,
      };
    }
    entry.count++;
    memoryStore.set(ip, entry);
    return { ok: true, remaining: MAX_REQUESTS - entry.count, resetAt: entry.resetAt, ip, banned: false };
  }

  try {
    const result = await ratelimit.limit(ip);
    if (!result.success) {
      const banResult = await recordFailedAttempt(ip, "login_rate_limit_exceeded");
      return {
        ok: false,
        remaining: 0,
        resetAt: Number(result.reset),
        ip,
        banned: banResult.banned,
        banRemainingMs: banResult.remainingMs,
        banReason: banResult.banned ? "Muitas tentativas de login. IP bloqueado temporariamente por 5 minutos." : undefined,
      };
    }
    return {
      ok: true,
      remaining: result.remaining,
      resetAt: Number(result.reset),
      ip,
      banned: false,
    };
  } catch (err) {
    console.error("Erro no rate limit Upstash (login):", err);
    // Login: falhar fechado — se o Redis cair, bloqueia
    return { ok: false, remaining: 0, resetAt: Date.now() + WINDOW_MS, ip, banned: true, banReason: "Serviço de rate limit indisponível. Tente novamente mais tarde." };
  }
}
