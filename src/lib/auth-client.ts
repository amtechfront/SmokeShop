import "server-only";
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";

const SESSION_MS = 8 * 60 * 60 * 1000; // 8 horas
const SALT_LEN = 16;
const KEY_LEN = 64;

const COOKIE = "__Host-client_session";

export function clientEnabled(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_BASE_URL);
}

export function clientPasswordMatches(input: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.startsWith("scrypt:")) return false;
  return verifyScrypt(input, storedHash);
}

function verifyScrypt(input: string, stored: string): boolean {
  const parts = stored.slice("scrypt:".length).split(":");
  if (parts.length !== 2) return false;
  const salt = Buffer.from(parts[0], "hex");
  const expected = Buffer.from(parts[1], "hex");
  if (salt.length !== SALT_LEN || expected.length !== KEY_LEN) return false;
  const key = scryptSync(createHash("sha256").update(input).digest(), salt, KEY_LEN);
  const c = Buffer.from(key);
  const d = Buffer.from(expected);
  return c.length === d.length && timingSafeEqual(c, d);
}

export function generateScryptHash(password: string): string {
  const salt = randomBytes(SALT_LEN);
  const key = scryptSync(createHash("sha256").update(password).digest(), salt, KEY_LEN);
  return `scrypt:${salt.toString("hex")}:${key.toString("hex")}`;
}

function sessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET não definido ou muito curto (mínimo 32 caracteres).");
  }
  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", sessionSecret()).update(payload).digest("hex");
}

function tokenIsValid(token: string | undefined): boolean {
  if (!token) return false;
  const [emailEncoded, exp, sig] = token.split("|");
  if (!emailEncoded || !exp || !sig || Number(exp) < Date.now()) return false;
  const email = decodeURIComponent(emailEncoded);
  const a = Buffer.from(sign(`${emailEncoded}|${exp}`));
  const b = Buffer.from(sig);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function getEmailFromToken(token: string | undefined): string | null {
  if (!token) return null;
  const [emailEncoded] = token.split("|");
  return emailEncoded ? decodeURIComponent(emailEncoded) : null;
}

export async function isClient(): Promise<boolean> {
  return tokenIsValid((await cookies()).get(COOKIE)?.value);
}

export async function requireClient(): Promise<void> {
  if (!(await isClient())) redirect("/cliente/login");
}

export async function startClientSession(email: string): Promise<void> {
  const exp = String(Date.now() + SESSION_MS);
  const emailEncoded = encodeURIComponent(email);
  const tokenPayload = `${emailEncoded}|${exp}`;
  (await cookies()).set(COOKIE, `${tokenPayload}|${sign(tokenPayload)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MS / 1000,
  });
}

export async function endClientSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function getClientByEmail(email: string): Promise<{
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  password_hash: string;
} | null> {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: "SELECT id, name, email, whatsapp, password_hash FROM users WHERE email = ?",
    args: [email],
  });
  const row = rows[0] as unknown as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    whatsapp: String(row.whatsapp ?? ""),
    password_hash: String(row.password_hash),
  };
}

export async function createClientAccount(
  name: string,
  email: string,
  whatsapp: string,
  password: string
): Promise<{ ok: boolean; error?: string }> {
  const db = await getDb();

  // Verificar se email já existe
  const existing = await db.execute({
    sql: "SELECT id FROM users WHERE email = ?",
    args: [email],
  });
  if (existing.rows.length > 0) {
    return { ok: false, error: "Email já cadastrado" };
  }

  const id = randomBytes(10).toString("hex");
  const password_hash = generateScryptHash(password);
  const now = new Date().toISOString();

  await db.execute({
    sql: `INSERT INTO users (id, name, email, whatsapp, password_hash, created_at)
          VALUES (?, ?, ?, ?, ?, ?)`,
    args: [id, name, email, whatsapp, password_hash, now],
  });

  return { ok: true };
}
