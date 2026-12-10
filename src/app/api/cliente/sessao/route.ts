import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";
import { getDb } from "@/lib/db";

const SESSION_MS = 8 * 60 * 60 * 1000;
const COOKIE = "__Host-client_session";

function sessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET não definido ou muito curto.");
  }
  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", sessionSecret()).update(payload).digest("hex");
}

export async function GET() {
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(COOKIE)?.value;

  if (!rawCookie) {
    return NextResponse.json({
      loggedIn: false,
      debug: { step: "no_cookie" },
    }, { status: 200 });
  }

  const parts = rawCookie.split(".");
  if (parts.length !== 3) {
    return NextResponse.json({
      loggedIn: false,
      debug: { step: "invalid_parts", partsCount: parts.length },
    }, { status: 200 });
  }

  const [emailEncoded, expStr, sig] = parts;
  const exp = Number(expStr);
  const now = Date.now();

  if (!emailEncoded || !expStr || !sig || exp < now) {
    return NextResponse.json({
      loggedIn: false,
      debug: { step: "expired_or_missing", exp, now, hasSig: Boolean(sig) },
    }, { status: 200 });
  }

  const email = decodeURIComponent(emailEncoded);
  const expectedSig = sign(`${email}.${expStr}`);
  const a = Buffer.from(expectedSig);
  const b = Buffer.from(sig);
  const sigValid = a.length === b.length && timingSafeEqual(a, b);

  if (!sigValid) {
    return NextResponse.json({
      loggedIn: false,
      debug: { step: "sig_invalid", email, exp },
    }, { status: 200 });
  }

  const db = await getDb();
  const { rows } = await db.execute({
    sql: "SELECT id, name, email, whatsapp FROM users WHERE email = ?",
    args: [email],
  });

  const row = rows[0] as unknown as Record<string, unknown> | undefined;
  if (!row) {
    return NextResponse.json({
      loggedIn: false,
      debug: { step: "user_not_found", email },
    }, { status: 200 });
  }

  return NextResponse.json({
    loggedIn: true,
    cliente: {
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      whatsapp: String(row.whatsapp ?? ""),
    },
  });
}
