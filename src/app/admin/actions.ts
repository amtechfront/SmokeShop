"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminEnabled, endSession, passwordMatches, requireAdmin, startSession } from "@/lib/auth";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { recordFailedAttempt } from "@/lib/ip-ban";
import { ART_KEYS, CATEGORIES } from "@/data/categories";
import { getDb } from "@/lib/db";
import { isOrderStatus } from "@/lib/order-labels";
import { setOrderStatus } from "@/lib/orders";

export async function loginAction(formData: FormData) {
  const headersList = await headers();
  const rl = rateLimit(headersList);
  if (!rl.ok) {
    redirect("/admin/login?erro=limite");
  }
  if (!adminEnabled()) redirect("/admin/login?erro=desativado");
  if (!passwordMatches(String(formData.get("senha") ?? ""))) {
    const ip = getClientIp(headersList);
    recordFailedAttempt(ip, "admin_login_failed");
    await new Promise((r) => setTimeout(r, 600)); // atrasa quem tenta adivinhar a senha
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

function readProduct(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const unit = String(formData.get("unit") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const category = String(formData.get("category") ?? "");
  const art = String(formData.get("art") ?? "");
  const featured = formData.get("featured") === "on";
  const price = Number(String(formData.get("price") ?? "").replace(",", "."));
  const stock = Number(formData.get("stock"));
  const valid =
    name.length > 0 && name.length <= 60 &&
    unit.length > 0 && unit.length <= 40 &&
    description.length <= 400 &&
    CATEGORIES.some((c) => c.id === category) &&
    (ART_KEYS as readonly string[]).includes(art) &&
    Number.isFinite(price) && price > 0 && price <= 10000 &&
    Number.isInteger(stock) && stock >= 0 && stock <= 100000;
  return valid ? { name, unit, description, category, art, priceCents: Math.round(price * 100), stock, featured } : null;
}

export async function updateProductAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const p = readProduct(formData);
  if (!p) redirect(`/admin/produtos?erro=${id}`);

  const db = await getDb();
  await db.execute({
    sql: `UPDATE products SET name = ?, unit = ?, description = ?, category = ?, art = ?, price_cents = ?, stock = ?, available = ?, featured = ? WHERE id = ?`,
    args: [p.name, p.unit, p.description, p.category, p.art, p.priceCents, p.stock, formData.get("available") ? 1 : 0, p.featured ? 1 : 0, id],
  });
  redirect(`/admin/produtos?salvo=${id}`);
}

function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function createProductAction(formData: FormData) {
  await requireAdmin();
  const p = readProduct(formData);
  const base = p ? slugify(p.name) : "";
  if (!p || !base) redirect("/admin/produtos?erro=novo");

  const db = await getDb();
  let slug = base;
  for (let n = 2; (await db.execute({ sql: "SELECT 1 FROM products WHERE slug = ?", args: [slug] })).rows.length > 0; n++) {
    slug = `${base}-${n}`;
  }
  const id = `prod_${slug}`;
  const pos = Number((await db.execute("SELECT COALESCE(MAX(position), -1) + 1 AS p FROM products")).rows[0].p);
  await db.execute({
    sql: `INSERT INTO products (id, slug, name, category, description, unit, price_cents, stock, art, image, available, position, featured)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    args: [id, slug, p.name, p.category, p.description, p.unit, p.priceCents, p.stock, p.art, String(formData.get("image") ?? ""), pos, p.featured ? 1 : 0],
  });
  redirect(`/admin/produtos?salvo=${id}`);
}

export async function deleteProductAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/admin/produtos?erro=sem-id");

  const db = await getDb();
  await db.execute({ sql: "DELETE FROM products WHERE id = ?", args: [id] });
  redirect("/admin/produtos?removido=1");
}

export async function setConfigAction(formData: FormData) {
  await requireAdmin();
  const key = String(formData.get("key") ?? "");
  const value = String(formData.get("value") ?? "");
  if (!key) redirect("/admin/configuracoes?erro=sem-chave");

  const db = await getDb();
  await db.execute({
    sql: `INSERT INTO config (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    args: [key, value],
  });
  redirect(`/admin/configuracoes?salvo=${key}`);
}
