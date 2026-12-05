"use server";

import { redirect } from "next/navigation";
import { endIncidentSession } from "@/lib/security-log";

export async function incidentLogoutAction() {
  await endIncidentSession();
  redirect("/admin/incidentes/login");
}
