import "server-only";
import { createClient, type Client, type InArgs } from "@libsql/client";
import { getDb } from "@/lib/db";
import type { Banner } from "@/types";

export async function getBanners(): Promise<Banner[]> {
  const db = await getDb();
  const res = await db.execute("SELECT id, title, image_desktop, image_mobile, link_url, position, active FROM banners ORDER BY position", [] as InArgs);
  return (res.rows as unknown[]).map((r) => {
    const x = r as unknown as Record<string, unknown>;
    return {
      id: String(x.id),
      title: String(x.title),
      imageDesktop: String(x.image_desktop),
      imageMobile: String(x.image_mobile),
      linkUrl: String(x.link_url),
      position: Number(x.position),
      active: Number(x.active) === 1,
    };
  });
}

export async function createBanner(data: Omit<Banner, "id">) {
  const db = await getDb();
  const id = `banner_${Date.now()}`;
  await db.execute(`INSERT INTO banners (id, title, image_desktop, image_mobile, link_url, position, active)
          VALUES (?, ?, ?, ?, ?, ?, ?)`, [id, data.title, data.imageDesktop, data.imageMobile, data.linkUrl, data.position, data.active ? 1 : 0] as InArgs);
  return { id };
}

export async function updateBanner(id: string, data: Partial<Banner>) {
  const db = await getDb();
  const sets: string[] = [];
  const args: unknown[] = [];
  if (data.title !== undefined) { sets.push("title = ?"); args.push(data.title); }
  if (data.imageDesktop !== undefined) { sets.push("image_desktop = ?"); args.push(data.imageDesktop); }
  if (data.imageMobile !== undefined) { sets.push("image_mobile = ?"); args.push(data.imageMobile); }
  if (data.linkUrl !== undefined) { sets.push("link_url = ?"); args.push(data.linkUrl); }
  if (data.position !== undefined) { sets.push("position = ?"); args.push(data.position); }
  if (data.active !== undefined) { sets.push("active = ?"); args.push(data.active ? 1 : 0); }
  if (sets.length === 0) return;
  args.push(id);
  await db.execute(`UPDATE banners SET ${sets.join(", ")} WHERE id = ?`, args as InArgs);
}

export async function deleteBanner(id: string) {
  const db = await getDb();
  await db.execute("DELETE FROM banners WHERE id = ?", [id] as InArgs);
}
