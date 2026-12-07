import "server-only";
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const SESSION_MS = 8 * 60 * 60 * 1000;
const SALT_LEN = 16;
const KEY_LEN = 64;

// O prefixo __Host- exige o atributo Secure (especificação). Em desenvolvimento
// local (localhost sobre HTTP) o navegador rejeita o cookie sem Secure,
// impossibilitando a sessão do admin. Usamos o prefixo apenas em produção; em
// desenvolvimento usamos um nome simples que funciona sobre HTTP.
const COOKIE =
  process.env.NODE_ENV === "production" ? "__Host-admin_session" : "admin_session";

export function adminEnabled(): boolean {
  // Ativa o admin se houver usuário + senha configurados via variáveis de
  // ambiente. Não há credenciais hardcoded no código.
  return Boolean(
    process.env.ADMIN_USER &&
      (process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD_HASH)
  );
}

/**
 * Valida o usuário do admin. Comparação constante de tempo.
 */
export function userMatches(input: string): boolean {
  const expected = process.env.ADMIN_USER;
  if (!expected) return false;
  const a = Buffer.from(createHash("sha256").update(input).digest());
  const b = Buffer.from(createHash("sha256").update(expected).digest());
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Valida a senha do admin. Suporta duas formas:
 * 1. scrypt:<salt_hex>:<hash_hex> (recomendado, definido via ADMIN_PASSWORD_HASH)
 * 2. Senha em texto claro (ADMIN_PASSWORD) — modo legado/desenvolvimento
 */
export function passwordMatches(input: string): boolean {
  const hashEnv = process.env.ADMIN_PASSWORD_HASH;
  if (hashEnv && hashEnv.startsWith("scrypt:")) {
    return verifyScrypt(input, hashEnv);
  }
  const real = process.env.ADMIN_PASSWORD;
  if (!real) return false;
  const a = Buffer.from(createHash("sha256").update(input).digest());
  const b = Buffer.from(createHash("sha256").update(real).digest());
  return a.length === b.length && timingSafeEqual(a, b);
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
  // ADMIN_SESSION_SECRET é o nome canônico; SESSION_SECRET / J W T_SECRET são
  // aceitos como aliases para facilitar a migração de outros projetos.
  const secret =
    process.env.ADMIN_SESSION_SECRET ||
    process.env.SESSION_SECRET ||
    process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "ADMIN_SESSION_SECRET (ou SESSION_SECRET / JWT_SECRET) não definido ou muito curto (mínimo 32 caracteres). Defina no .env.local e reinicie o servidor.",
    );
  }
  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", sessionSecret()).update(payload).digest("hex");
}

function tokenIsValid(token: string | undefined): boolean {
  if (!token || !adminEnabled()) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const a = Buffer.from(sign(exp));
  const b = Buffer.from(sig);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function isAdmin(): Promise<boolean> {
  return tokenIsValid((await cookies()).get(COOKIE)?.value);
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function startSession(): Promise<void> {
  const exp = String(Date.now() + SESSION_MS);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MS / 1000,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
