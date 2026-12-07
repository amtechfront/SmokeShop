import "server-only";
import fs from "node:fs";
import path from "node:path";

const STORE_FILE = path.resolve(process.cwd(), "data", "rate-limit.json");

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

function ensureDataDir(): void {
  const dir = path.dirname(STORE_FILE);
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(STORE_FILE)) {
      fs.writeFileSync(STORE_FILE, JSON.stringify({}, null, 2));
    }
  } catch {
    // Em ambiente serverless (Vercel) o sistema de arquivos é somente-leitura.
    // O rate limit continua funcionando apenas em memória.
  }
}

function loadStore(): Record<string, RateLimitEntry> {
  try {
    ensureDataDir();
    const raw = fs.readFileSync(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)
      ? (parsed as Record<string, RateLimitEntry>)
      : {};
  } catch {
    return {};
  }
}

function saveStore(store: Record<string, RateLimitEntry>): void {
  ensureDataDir();
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2));
  } catch {
    // Em ambiente serverless (Vercel) o sistema de arquivos é somente-leitura.
    // Não falhar a operação por causa disso: o rate limit continua funcionando
    // apenas em memória para esta instância.
  }
}

export function getStoreEntry(ip: string): RateLimitEntry | undefined {
  return loadStore()[ip];
}

export function setStoreEntry(ip: string, entry: RateLimitEntry): void {
  const store = loadStore();
  store[ip] = entry;
  saveStore(store);
}

export function clearExpiredStoreEntries(now = Date.now()): void {
  const store = loadStore();
  let changed = false;
  for (const [ip, entry] of Object.entries(store)) {
    if (now > entry.resetAt) {
      delete store[ip];
      changed = true;
    }
  }
  if (changed) saveStore(store);
}

export function getAllStoreEntries(): Record<string, RateLimitEntry> {
  return loadStore();
}
