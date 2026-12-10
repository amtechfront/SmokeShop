import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isClient, getEmailFromToken } from "@/lib/auth-client";
import { getDb } from "@/lib/db";

export async function GET() {
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get("__Host-client_session")?.value;
  const cookieExists = Boolean(rawCookie);

  if (!(await isClient())) {
    return NextResponse.json({
      loggedIn: false,
      debug: { cookieExists, cookieLength: rawCookie?.length ?? 0 },
    }, { status: 200 });
  }

  const token = (await cookies()).get("__Host-client_session")?.value;
  const emailEncoded = getEmailFromToken(token);
  const email = emailEncoded ? decodeURIComponent(emailEncoded) : null;

  if (!email) {
    return NextResponse.json({ loggedIn: false }, { status: 200 });
  }

  const db = await getDb();
  const { rows } = await db.execute({
    sql: "SELECT id, name, email, whatsapp FROM users WHERE email = ?",
    args: [email],
  });

  const row = rows[0] as unknown as Record<string, unknown> | undefined;
  if (!row) {
    return NextResponse.json({ loggedIn: false }, { status: 200 });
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
