"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { adminEnabled, endSession, passwordMatches, requireAdmin, startSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { isOrderStatus } from "@/lib/order-labels";
import { setOrderStatus } from "@/lib/orders";
import { SIZES } from "@/data/customize";
import { GLYPH_KEYS } from "@/components/StampGlyph";

const HEX = /^#[0-9a-fA-F]{6}$/;

export async function loginAction(formData: FormData) {
  const headersList = await headers();
  const rl = rateLimit(headersList);
  if (!rl.ok) {
    redirect("/admin/login?erro=rate_limit");
  }
  if (!adminEnabled()) redirect("/admin/login?erro=desativado");
  if (!passwordMatches(String(formData.get("senha") ?? ""))) {
    const ip = getClientIp(headersList);
    const { recordFailedAttempt } = await import("@/lib/ip-ban");
    await recordFailedAttempt(ip, "admin_login_failed");
    await new Promise((r) => setTimeout(r, 600));
    redirect("/admin/login?erro=senha");
  }
  await startSession();
  redirect("/admin");
}

export async function logoutAction() {
  await endSession();
  redirect("/admin/login");
}

export async function updateOrderStatusAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = formData.get("status");
  if (!isOrderStatus(status)) redirect(`/admin/pedidos/${id}?erro=status`);
  const result = await setOrderStatus(id, status);
  redirect(`/admin/pedidos/${id}?${result.ok ? "ok=1" : "erro=pedido"}`);
}

export async function updateProductAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const price = Number(String(formData.get("price") ?? "").replace(",", "."));
  if (!Number.isFinite(price) || price <= 0 || price > 10000) redirect(`/admin/produtos?erro=${id}`);

  const stocks = SIZES.map((size) => ({ size, stock: Number(formData.get(`stock_${size}`)) }));
  if (stocks.some((s) => !Number.isInteger(s.stock) || s.stock < 0 || s.stock > 100000)) {
    redirect(`/admin/produtos?erro=${id}`);
  }

  const db = await getDb();
  await db.batch(
    [
      {
        sql: "UPDATE products SET price_cents = ?, available = ? WHERE id = ?",
        args: [Math.round(price * 100), formData.get("available") ? 1 : 0, id],
      },
      ...stocks.map((s) => ({
        sql: "UPDATE variants SET stock = ? WHERE product_id = ? AND size = ?",
        args: [s.stock, id, s.size],
      })),
    ],
    "write"
  );
  redirect(`/admin/produtos?salvo=${id}`);
}

function readStamp(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const glyph = String(formData.get("glyph") ?? "");
  const ink = String(formData.get("ink") ?? "");
  const inkLight = String(formData.get("inkLight") ?? "");
  const valid = name.length > 0 && name.length <= 40 && GLYPH_KEYS.includes(glyph) && HEX.test(ink) && HEX.test(inkLight);
  return valid ? { name, glyph, ink, inkLight } : null;
}

export async function saveStampAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const stamp = readStamp(formData);
  if (!stamp) redirect(`/admin/estampas?erro=${id}`);

  const db = await getDb();
  await db.execute({
    sql: "UPDATE stamps SET name = ?, glyph = ?, ink = ?, ink_light = ?, active = ? WHERE id = ?",
    args: [stamp.name, stamp.glyph, stamp.ink, stamp.inkLight, formData.get("active") ? 1 : 0, id],
  });
  redirect(`/admin/estampas?salvo=${id}`);
}

function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function createStampAction(formData: FormData) {
  await requireAdmin();
  const stamp = readStamp(formData);
  const base = stamp ? slugify(stamp.name) : "";
  if (!stamp || !base) redirect("/admin/estampas?erro=nova");

  const db = await getDb();
  let id = base;
  for (let n = 2; (await db.execute({ sql: "SELECT 1 FROM stamps WHERE id = ?", args: [id] })).rows.length > 0; n++) {
    id = `${base}-${n}`;
  }
  const pos = Number((await db.execute("SELECT COALESCE(MAX(position), -1) + 1 AS p FROM stamps")).rows[0].p);
  await db.execute({
    sql: "INSERT INTO stamps (id, name, glyph, image, ink, ink_light, active, position) VALUES (?, ?, ?, ?, ?, ?, 1, ?)",
    args: [id, stamp.name, stamp.glyph, `/stamps/${id}.png`, stamp.ink, stamp.inkLight, pos],
  });
  redirect(`/admin/estampas?salvo=${id}`);
}
