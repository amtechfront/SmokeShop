import { NextResponse } from "next/server";
import { logSecurityEvent } from "@/lib/security-log";

export const dynamic = "force-dynamic";

export async function GET() {
  const ip = "unknown";

  await logSecurityEvent({
    eventType: "honeypot_env",
    path: "/admin/.env",
    description: "Tentativa de acessar arquivo .env via honeypot - possivel atacante procurando credenciais",
    severity: "critical",
    metadata: { ip, file: ".env", honeypot: true },
  });

  return new NextResponse(
    `ADMIN_PASSWORD_HASH=scrypt:fakehash:salt\nADMIN_SESSION_SECRET=fakesecret\nMERCADOPAGO_WEBHOOK_SECRET=fakewebhook\nNEXT_PUBLIC_BASE_URL=http://localhost:3000`,
    {
      status: 200,
      headers: { "Content-Type": "text/plain" },
    }
  );
}
