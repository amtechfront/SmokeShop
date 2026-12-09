"use server";

import { type Client, type InArgs } from "@libsql/client";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminEnabled, endSession, passwordMatches, requireAdmin, startSession, userMatches } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { rateLimit as rateLimitLogin } from "@/lib/rate-limit-login";
import { recordFailedAttempt } from "@/lib/ip-ban";
import { getClientIp } from "@/lib/client-ip";
import { ART_KEYS, CATEGORIES } from "@/data/categories";
import { getDb } from "@/lib/db";
import { setKitConfig } from "@/lib/site-settings";
import { logAudit } from "@/lib/audit-log";
import { isOrderStatus } from "@/lib/order-labels";
import { setOrderStatus } from "@/lib/orders";
import type { KitConfig } from "@/types/kit-builder";

export async function loginAction(formData: FormData) {
  const headersList = await headers();
  const rl = await rateLimit(headersList);
  if (!rl.ok) {
    redirect("/admin/login?erro=limite");
  }

  // Rate limit dedicado para login (3 req/min por IP)
  const rlLogin = await rateLimitLogin(headersList);
  if (!rlLogin.ok) {
    redirect("/admin/login?erro=limite");
  }
  if (!adminEnabled()) redirect("/admin/login?erro=desativado");
  const usuario = String(formData.get("usuario") ?? "").trim();
  const senha = String(formData.get("senha") ?? "");
  if (!userMatches(usuario)) {
    const ip = getClientIp(headersList);
    await recordFailedAttempt(ip, "admin_login_failed");
    await new Promise((r) => setTimeout(r, 600));
    redirect("/admin/login?erro=usuario");
  }
  if (!passwordMatches(senha)) {
    const ip = getClientIp(headersList);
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
  // Gera SKU automaticamente se estiver vazio (nao sobrescreve SKU existente)
  let sku = p.sku;
  if (!sku) {
    sku = await generateNextSku(db, p.categoryId, p.category);
  }

  await db.execute({
    sql: `UPDATE products SET name = ?, unit = ?, description = ?, category = ?, art = ?, sku = ?, price_cents = ?, price_promo_cents = ?, stock = ?, weight_g = ?, width_cm = ?, height_cm = ?, depth_cm = ?, category_id = ?, image = ?, images_json = ?, variants_json = ?, available = ?, featured = ? WHERE id = ?`,
    args: [
      p.name, p.unit, p.description, p.category, p.art, sku,
      p.priceCents, p.pricePromoCents, p.stock,
      p.weightG, p.widthCm, p.heightCm, p.depthCm, p.categoryId,
      p.image, p.imagesJson, p.variantsJson,
      p.available ? 1 : 0, p.featured ? 1 : 0, id
    ].filter((a): a is string | number | null => a !== undefined),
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

/** Prefixo de 3 letras do SKU com base na categoria. */
function skuPrefix(category: string): string {
  const map: Record<string, string> = {
    sedas: "SED",
    filtros: "FIL",
    isqueiros: "ISO",
    acessorios: "ACC",
  };
  return map[category] ?? "PRO";
}

/** Gera o proximo SKU disponível para a categoria (ex: SED-001). */
async function generateNextSku(db: Client, categoryId: string | undefined, category: string): Promise<string> {
  const prefix = skuPrefix(category);
  const already = await db.execute({
    sql: `SELECT COUNT(*) AS n FROM products WHERE (category_id = ? OR (category_id IS NULL AND category = ?))`,
    args: [categoryId ?? null, category] as InArgs,
  });
  const n = Number((already.rows[0] as Record<string, unknown>).n) + 1;
  return `${prefix}-${String(n).padStart(3, "0")}`;
}

export async function createProductAction(formData: FormData) {
  await requireAdmin();
  const p = readProduct(formData);
  const base = p ? slugify(p.name) : "";
  if (!p || !base) redirect("/admin/produtos?erro=novo");

  const db = await getDb();
  // Gera SKU automaticamente se estiver vazio: PREFIX-001 baseado na categoria
  let sku = p.sku;
  if (!sku) {
    sku = await generateNextSku(db, p.categoryId, p.category);
  }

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
      id, slug, p.name, p.category, p.description, p.unit, p.priceCents, p.pricePromoCents, sku,
      p.stock, p.weightG, p.widthCm, p.heightCm, p.depthCm, p.categoryId,
      p.art, p.image, p.imagesJson, p.variantsJson, p.available ? 1 : 0, pos, p.featured ? 1 : 0
    ].filter((a): a is string | number | null => a !== undefined),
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
  const original = (await db.execute("SELECT * FROM products WHERE id = ?", [id])).rows[0];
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

/**
 * Server Action protegida por requireAdmin() (__Host-admin_session).
 * Salva a configuração do kit (KitConfig) em site_settings com validação
 * e sanitização server-side e registro de log de auditoria.
 */
export async function saveKitConfigAction(formData: FormData) {
  "use server";
  await requireAdmin();

  const headersList = await headers();
  const ip = String((headersList.get("x-forwarded-for") ?? "unknown").split(",")[0]?.trim() || "unknown");

  const parseNumber = (value: unknown, fallback: number, min = 0, max = Infinity): number => {
    const n = Number(value);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(Math.max(n, min), max);
  };

  const enabled = formData.get("enabled") === "on" || formData.get("enabled") === "true";

  const tier1MinItems = Math.max(1, Math.min(50, parseNumber(formData.get("tier1MinItems"), 3, 1, 50)));
  const tier1MinSubtotal = Math.max(0, parseNumber(formData.get("tier1MinSubtotal"), 45, 0));
  const tier1DiscountPercent = Math.max(0, Math.min(100, parseNumber(formData.get("tier1DiscountPercent"), 5, 0, 100)));

  const tier2MinSubtotal = Math.max(0, parseNumber(formData.get("tier2MinSubtotal"), 85, 0));
  const tier2DiscountPercent = Math.max(0, Math.min(100, parseNumber(formData.get("tier2DiscountPercent"), 8, 0, 100)));
  const tier2GiftEnabled = formData.get("tier2GiftEnabled") === "on" || formData.get("tier2GiftEnabled") === "true";
  const tier2GiftLabel = String(formData.get("tier2GiftLabel") ?? "1 Seda King Size ou Piteira de Brinde")
    .trim()
    .slice(0, 120);

  const tier3MinSubtotal = Math.max(0, parseNumber(formData.get("tier3MinSubtotal"), 140, 0));
  const tier3DiscountPercent = Math.max(0, Math.min(100, parseNumber(formData.get("tier3DiscountPercent"), 10, 0, 100)));
  const tier3FreeStateShipping = formData.get("tier3FreeStateShipping") === "on" || formData.get("tier3FreeStateShipping") === "true";

  const nextConfig: KitConfig = {
    enabled,
    tier1MinItems,
    tier1MinSubtotal,
    tier1DiscountPercent,
    tier2MinSubtotal,
    tier2DiscountPercent,
    tier2GiftEnabled,
    tier2GiftLabel,
    tier3MinSubtotal,
    tier3DiscountPercent,
    tier3FreeStateShipping,
  };

  await setKitConfig(nextConfig);

  try {
    await logAudit({
      action: "kit_config_saved",
      targetId: "kit_config",
      details: JSON.stringify(nextConfig),
      ip,
    });
  } catch {
    // Falha de auditoria não deve impedir o salvamento da configuração.
  }

  return redirect("/admin/vitrine?salvo=kit_config");
}

/**
 * Server Action chamada pelo AdminKitConfigCard (cliente). Recebe o KitConfig
 * serializado como JSON num único campo do FormData, valida/sanitiza,
 * persiste em site_settings e registra auditoria. Retorna { ok, message? }
 * sem redirecionar, adequado a chamada direta do cliente.
 */
export async function saveKitConfigJsonAction(formData: FormData) {
  "use server";
  await requireAdmin();

  const headersList = await headers();
  const ip = String((headersList.get("x-forwarded-for") ?? "unknown").split(",")[0]?.trim() || "unknown");

  const raw = String(formData.get("config_json") ?? "");
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return { ok: false, message: "Configuração do kit inválida." };
  }

  const parseNumber = (value: unknown, fallback: number, min = 0, max = Infinity): number => {
    const n = Number(value);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(Math.max(n, min), max);
  };

  const nextConfig: KitConfig = {
    enabled: parsed.enabled === true || parsed.enabled === "true" || parsed.enabled === 1,
    tier1MinItems: Math.max(1, Math.min(50, parseNumber(parsed.tier1MinItems, 3, 1, 50))),
    tier1MinSubtotal: Math.max(0, parseNumber(parsed.tier1MinSubtotal, 45, 0)),
    tier1DiscountPercent: Math.max(0, Math.min(100, parseNumber(parsed.tier1DiscountPercent, 5, 0, 100))),
    tier2MinSubtotal: Math.max(0, parseNumber(parsed.tier2MinSubtotal, 85, 0)),
    tier2DiscountPercent: Math.max(0, Math.min(100, parseNumber(parsed.tier2DiscountPercent, 8, 0, 100))),
    tier2GiftEnabled: parsed.tier2GiftEnabled === true || parsed.tier2GiftEnabled === "true",
    tier2GiftLabel: String(parsed.tier2GiftLabel ?? "1 Seda King Size ou Piteira de Brinde").trim().slice(0, 120),
    tier3MinSubtotal: Math.max(0, parseNumber(parsed.tier3MinSubtotal, 140, 0)),
    tier3DiscountPercent: Math.max(0, Math.min(100, parseNumber(parsed.tier3DiscountPercent, 10, 0, 100))),
    tier3FreeStateShipping: parsed.tier3FreeStateShipping === true || parsed.tier3FreeStateShipping === "true",
  };

  await setKitConfig(nextConfig);

  try {
    await logAudit({
      action: "kit_config_saved",
      targetId: "kit_config",
      details: JSON.stringify(nextConfig),
      ip,
    });
  } catch {
    // Falha de auditoria não deve impedir o salvamento.
  }

  return { ok: true, message: "Configurações do kit salvas!" };
}
