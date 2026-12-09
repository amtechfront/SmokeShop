"use server";

import { redirect } from "next/navigation";
import { requireIncidentAuth } from "@/lib/security-log";
import {
  deleteSecurityEvent,
  clearOldSecurityEvents,
  getAllSecurityEvents,
  getSecurityStats,
} from "@/lib/security-log";
import { unbanIp, getAllBans } from "@/lib/ip-ban";

export async function deleteSecurityEventAction(formData: FormData) {
  await requireIncidentAuth();
  const id = formData.get("id") as string;
  await deleteSecurityEvent(id);
  redirect("/admin/seguranca");
}

export async function clearOldSecurityEventsAction(formData: FormData) {
  await requireIncidentAuth();
  const days = Number(formData.get("days")) || 30;
  await clearOldSecurityEvents(days);
  redirect("/admin/seguranca");
}

export async function unbanIpAction(formData: FormData) {
  await requireIncidentAuth();
  const ip = formData.get("ip") as string;
  await unbanIp(ip);
  redirect("/admin/seguranca");
}

export async function getAllSecurityEventsAction() {
  await requireIncidentAuth();
  const events = await getAllSecurityEvents();
  const bans = await getAllBans();
  return { events, bans };
}

export async function getSecurityStatsAction() {
  await requireIncidentAuth();
  const stats = await getSecurityStats();
  return stats;
}
