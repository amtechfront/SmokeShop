import "server-only";
import { Redis } from "@upstash/redis";

let redis: Redis | null = null;
let redisReady = false;
let redisError: string | null = null;

export function getRedis(): Redis {
  if (!redis) {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;
    if (!url || !token) {
      redisError = "UPSTASH_REDIS_REST_URL ou UPSTASH_REDIS_REST_TOKEN não definidos";
      console.error(redisError);
      throw new Error(redisError);
    }
    redis = new Redis({ url, token });
  }
  return redis;
}

export async function redisPing(): Promise<{ ok: boolean; error?: string }> {
  if (redisError) return { ok: false, error: redisError };
  try {
    const client = getRedis();
    await client.ping();
    redisReady = true;
    return { ok: true };
  } catch (err) {
    redisError = err instanceof Error ? err.message : "Erro desconhecido ao conectar Redis";
    redisReady = false;
    console.error("Redis ping falhou:", redisError);
    return { ok: false, error: redisError };
  }
}

export function isRedisReady(): boolean {
  return redisReady;
}

export { Redis };
