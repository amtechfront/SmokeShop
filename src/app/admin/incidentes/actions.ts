"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { incidentViewerEnabled, startIncidentSession, endIncidentSession } from "@/lib/security-log";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { recordFailedAttempt } from "@/lib/ip-ban";
import { scryptSync, timingSafeEqual } from "node:crypto";

export async function incidentAction(formData: FormData) {
  const headersList = await headers();
  const rl = rateLimit(headersList);
  if (!rl.ok) {
    redirect("/admin/incidentes/login?erro=rate_limit");
  }

  if (!incidentViewerEnabled()) redirect("/admin/incidentes/login?erro=desativado");

  const ip = getClientIp(headersList);
  const senha = String(formData.get("senha") ?? "");
  const stored = process.env.INCIDENT_PASSWORD_HASH;
  if (!stored) {
    await recordFailedAttempt(ip, "incident_login_failed_no_hash");
    redirect("/admin/incidentes/login?erro=senha");
  }

  const parts = stored.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    await recordFailedAttempt(ip, "incident_login_failed_bad_hash");
    redirect("/admin/incidentes/login?erro=senha");
  }

  const salt = Buffer.from(parts[1], "hex");
  const expected = Buffer.from(parts[2], "hex");
  const derived = scryptSync(senha, salt, expected.length);

  if (derived.length !== expected.length || !timingSafeEqual(derived, expected)) {
    await recordFailedAttempt(ip, "incident_login_failed");
    await new Promise((r) => setTimeout(r, 600));
    redirect("/admin/incidentes/login?erro=senha");
  }

  await startIncidentSession();
  redirect("/admin/incidentes");
}

export async function incidentLogoutAction() {
  await endIncidentSession();
  redirect("/admin/incidentes/login");
}
