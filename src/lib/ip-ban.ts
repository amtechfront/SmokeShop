import "server-only";
import { getRedis } from "@/lib/redis";

const BAN_MS = 5 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;

let redisError: string | null = null;

try {
  getRedis();
} catch (err) {
  redisError = err instanceof Error ? err.message : "Erro ao inicializar IP ban";
  console.error(redisError);
}

// Fallback em memória para desenvolvimento sem Upstash
const memoryBans = new Map<string, { banUntil: number; reason: string; attempts: number }>();

export async function recordFailedAttempt(ip: string, reason: string): Promise<{ banned: boolean; remainingMs?: number }> {
  if (redisError) {
    // Fallback em memória
    const now = Date.now();
    const existing = memoryBans.get(ip);
    if (existing && now < existing.banUntil) {
      return { banned: true, remainingMs: existing.banUntil - now };
    }

    let attempt = existing ? existing.attempts + 1 : 1;
    let banUntil = 0;
    if (attempt >= MAX_FAILED_ATTEMPTS) {
      banUntil = now + BAN_MS;
      attempt = 0;
    }

    memoryBans.set(ip, { banUntil, reason, attempts: attempt });

    return { banned: banUntil > 0, remainingMs: banUntil > 0 ? BAN_MS : undefined };
  }

  const redis = getRedis();
  const key = `smokeshop:ban:${ip}`;
  const now = Date.now();
  const existing = await redis.get<{ attempts: number; banUntil: number }>(key);

  if (existing && now < existing.banUntil) {
    return { banned: true, remainingMs: existing.banUntil - now };
  }

  let attempt = existing ? existing.attempts + 1 : 1;
  let banUntil = 0;
  if (attempt >= MAX_FAILED_ATTEMPTS) {
    banUntil = now + BAN_MS;
    attempt = 0;
  }

  await redis.set(key, { attempts: attempt, banUntil }, { ex: Math.ceil(BAN_MS / 1000) });

  return { banned: banUntil > 0, remainingMs: banUntil > 0 ? BAN_MS : undefined };
}

export async function isIpBanned(ip: string): Promise<{ banned: boolean; remainingMs?: number; reason?: string }> {
  if (redisError) {
    const now = Date.now();
    const ban = memoryBans.get(ip);
    if (!ban || now >= ban.banUntil) return { banned: false };
    return { banned: true, remainingMs: ban.banUntil - now, reason: ban.reason };
  }

  const redis = getRedis();
  const key = `smokeshop:ban:${ip}`;
  const now = Date.now();
  const ban = await redis.get<{ banUntil: number; reason: string }>(key);
  if (!ban || now >= ban.banUntil) return { banned: false };
  return { banned: true, remainingMs: ban.banUntil - now, reason: ban.reason };
}

export async function getAllBans(): Promise<Array<{ ip: string; reason: string; attempts: number; remainingMs: number }>> {
  if (redisError) {
    const now = Date.now();
    return Array.from(memoryBans.entries())
      .filter(([, ban]) => now < ban.banUntil)
      .map(([ip, ban]) => ({
        ip,
        reason: ban.reason,
        attempts: ban.attempts,
        remainingMs: ban.banUntil - now,
      }));
  }

  const redis = getRedis();
  const keys = await redis.keys("smokeshop:ban:*");
  const now = Date.now();
  const result: Array<{ ip: string; reason: string; attempts: number; remainingMs: number }> = [];

  for (const key of keys) {
    const ban = await redis.get<{ banUntil: number; reason: string; attempts: number }>(key);
    if (ban && now < ban.banUntil) {
      const ip = key.replace("smokeshop:ban:", "");
      result.push({
        ip,
        reason: ban.reason,
        attempts: ban.attempts,
        remainingMs: ban.banUntil - now,
      });
    }
  }

  return result;
}

export async function unbanIp(ip: string): Promise<boolean> {
  if (redisError) {
    const before = memoryBans.size;
    memoryBans.delete(ip);
    return memoryBans.size < before;
  }

  const redis = getRedis();
  const key = `smokeshop:ban:${ip}`;
  const deleted = await redis.del(key);
  return deleted > 0;
}
