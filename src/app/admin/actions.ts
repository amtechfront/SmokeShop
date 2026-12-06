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
  const sku = String(formData.get("sku") ?? "").trim();
  const featured = formData.get("featured") === "on";
  const available = formData.get("available") === "on";
  const price = Number(String(formData.get("price") ?? "").replace(",", "."));
  const pricePromo = formData.get("pricePromo") ? Number(String(formData.get("pricePromo") ?? "").replace(",", ".")) : undefined;
  const stock = Number(formData.get("stock"));
  const weightG = formData.get("weightG") ? Number(formData.get("weightG")) : undefined;
  const widthCm = formData.get("widthCm") ? Number(formData.get("widthCm")) : undefined;
  const heightCm = formData.get("heightCm") ? Number(formData.get("heightCm")) : undefined;
  const depthCm = formData.get("depthCm") ? Number(formData.get("depthCm")) : undefined;
  const categoryId = String(formData.get("categoryId") ?? "") || undefined;
  const image = String(formData.get("image") ?? "");
  const imagesJson = String(formData.get("images_json") ?? "[]");
  const variantsJson = String(formData.get("variants_json") ?? "[]");
  const valid =
    name.length > 0 && name.length <= 60 &&
    unit.length > 0 && unit.length <= 40 &&
    description.length <= 400 &&
    CATEGORIES.some((c) => c.id === category) &&
    (ART_KEYS as readonly string[]).includes(art) &&
    Number.isFinite(price) && price > 0 && price <= 10000 &&
    Number.isInteger(stock) && stock >= 0 && stock <= 100000;
  return valid ? {
    name, unit, description, category, art, sku,
    priceCents: Math.round(price * 100),
    pricePromoCents: pricePromo ? Math.round(pricePromo * 100) : null,
    stock,
    weightG: weightG ?? null,
    widthCm: widthCm ?? null,
    heightCm: heightCm ?? null,
    depthCm: depthCm ?? null,
    categoryId,
    image,
    imagesJson,
    variantsJson,
    available,
    featured,
  } : null;
}

export async function updateProductAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const p = readProduct(formData);
  if (!p) redirect(`/admin/produtos?erro=${id}`);

  const db = await getDb();
  await db.execute({
    sql: `UPDATE products SET name = ?, unit = ?, description = ?, category = ?, art = ?, sku = ?, price_cents = ?, price_promo_cents = ?, stock = ?, weight_g = ?, width_cm = ?, height_cm = ?, depth_cm = ?, category_id = ?, image = ?, images_json = ?, variants_json = ?, available = ?, featured = ? WHERE id = ?`,
    args: [
      p.name, p.unit, p.description, p.category, p.art, p.sku,
      p.priceCents, p.pricePromoCents, p.stock,
      p.weightG, p.widthCm, p.heightCm, p.depthCm, p.categoryId,
      p.image, p.imagesJson, p.variantsJson,
      p.available ? 1 : 0, p.featured ? 1 : 0, id
    ].filter(a => a !== undefined) as any,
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
    sql: `INSERT INTO products (id, slug, name, category, description, unit, price_cents, price_promo_cents, sku, stock, weight_g, width_cm, height_cm, depth_cm, category_id, art, image, images_json, variants_json, available, position, featured)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id, slug, p.name, p.category, p.description, p.unit, p.priceCents, p.pricePromoCents, p.sku,
      p.stock, p.weightG, p.widthCm, p.heightCm, p.depthCm, p.categoryId,
      p.art, p.image, p.imagesJson, p.variantsJson, p.available ? 1 : 0, pos, p.featured ? 1 : 0
    ].filter(a => a !== undefined) as any,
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

export async function duplicateProductAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/admin/produtos?erro=sem-id");

  const db = await getDb();
  const original = (await db.execute("SELECT * FROM products WHERE id = ?", [id] as any)).rows[0];
  if (!original) redirect("/admin/produtos?erro=nao-encontrado");

  const base = slugify(String(original.name) + "-copia");
  let slug = base;
  for (let n = 2; (await db.execute({ sql: "SELECT 1 FROM products WHERE slug = ?", args: [slug] })).rows.length > 0; n++) {
    slug = `${base}-${n}`;
  }
  const newId = `prod_${slug}`;
  const pos = Number((await db.execute("SELECT COALESCE(MAX(position), -1) + 1 AS p FROM products")).rows[0].p);
  await db.execute({
    sql: `INSERT INTO products (id, slug, name, category, description, unit, price_cents, price_promo_cents, sku, stock, weight_g, width_cm, height_cm, depth_cm, category_id, art, image, images_json, variants_json, available, position, featured)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      newId, slug, String(original.name) + " (cópia)", String(original.category), String(original.description), String(original.unit),
      Number(original.price_cents), original.price_promo_cents, String(original.sku ?? ""),
      Number(original.stock), original.weight_g, original.width_cm, original.height_cm, original.depth_cm, original.category_id,
      String(original.art), String(original.image), String(original.images_json ?? "[]"), String(original.variants_json ?? "[]"),
      Number(original.available) === 1 ? 1 : 0, pos, 0
    ],
  });
  redirect(`/admin/produtos?salvo=${newId}`);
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
