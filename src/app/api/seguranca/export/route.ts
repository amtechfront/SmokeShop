import { NextResponse } from "next/server";
import { requireIncidentAuth } from "@/lib/security-log";
import { exportSecurityEvents } from "@/lib/security-log";

export async function GET(req: Request) {
  await requireIncidentAuth();

  const { searchParams } = new URL(req.url);
  const format = (searchParams.get("format") || "json") as "json" | "csv";

  const content = await exportSecurityEvents(format);

  if (format === "csv") {
    return new NextResponse(content, {
      headers: {
        "Content-Disposition": `attachment; filename="seguranca-${new Date().toISOString().slice(0, 10)}.csv"`,
        "Content-Type": "text/csv; charset=utf-8",
      },
    });
  }

  return new NextResponse(content, {
    headers: {
      "Content-Disposition": `attachment; filename="seguranca-${new Date().toISOString().slice(0, 10)}.json"`,
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}
