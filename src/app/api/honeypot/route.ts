import { NextResponse } from "next/server";
import { logSecurityEvent } from "@/lib/security-log";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const userAgent = req.headers.get("user-agent") ?? "unknown";

  await logSecurityEvent({
    eventType: "honeypot_api",
    path: "/api/honeypot",
    description: `Tentativa de acesso a API honeypot - IP: ${ip}, UA: ${userAgent}`,
    severity: "high",
    metadata: { ip, userAgent, method: "POST" },
  });

  return NextResponse.json(
    { error: "Internal Server Error", code: 500 },
    { status: 500 }
  );
}

export async function GET(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const userAgent = req.headers.get("user-agent") ?? "unknown";

  await logSecurityEvent({
    eventType: "honeypot_api",
    path: "/api/honeypot",
    description: `Tentativa de acesso a API honeypot - IP: ${ip}, UA: ${userAgent}`,
    severity: "high",
    metadata: { ip, userAgent, method: "GET" },
  });

  return NextResponse.json(
    { error: "Not Found", code: 404 },
    { status: 404 }
  );
}

export async function PUT(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const userAgent = req.headers.get("user-agent") ?? "unknown";

  await logSecurityEvent({
    eventType: "honeypot_api",
    path: "/api/honeypot",
    description: `Tentativa PUT a API honeypot - IP: ${ip}, UA: ${userAgent}`,
    severity: "critical",
    metadata: { ip, userAgent, method: "PUT" },
  });

  return NextResponse.json(
    { error: "Method Not Allowed", code: 405 },
    { status: 405 }
  );
}

export async function DELETE(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const userAgent = req.headers.get("user-agent") ?? "unknown";

  await logSecurityEvent({
    eventType: "honeypot_api",
    path: "/api/honeypot",
    description: `Tentativa DELETE a API honeypot - IP: ${ip}, UA: ${userAgent}`,
    severity: "critical",
    metadata: { ip, userAgent, method: "DELETE" },
  });

  return NextResponse.json(
    { error: "Method Not Allowed", code: 405 },
    { status: 405 }
  );
}
