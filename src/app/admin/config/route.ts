import { NextResponse } from "next/server";
import { logSecurityEvent } from "@/lib/security-log";

export const dynamic = "force-dynamic";

export async function GET() {
  await logSecurityEvent({
    eventType: "honeypot_config",
    path: "/admin/config",
    description: "Tentativa de acessar configuracao interna via honeypot",
    severity: "high",
    metadata: { honeypot: true, endpoint: "config" },
  });

  return NextResponse.json(
    { error: "Configuracao nao encontrada", code: 404 },
    { status: 404 }
  );
}
