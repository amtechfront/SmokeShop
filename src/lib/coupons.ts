import "server-only";
import { createClient, type Client, type InArgs } from "@libsql/client";
import { getDb } from "@/lib/db";
import type { Coupon } from "@/types";

export async function getCoupons(): Promise<Coupon[]> {
  const db = await getDb();
  const res = await db.execute("SELECT code, type, value_cents, min_subtotal_cents, max_uses, used_count, expires_at, active FROM coupons ORDER BY code", [] as InArgs);
  return (res.rows as unknown[]).map((r) => {
    const x = r as unknown as Record<string, unknown>;
    return {
      code: String(x.code),
      type: x.type as "percent" | "fixed",
      valueCents: Number(x.value_cents),
      minSubtotalCents: Number(x.min_subtotal_cents),
      maxUses: x.max_uses ? Number(x.max_uses) : undefined,
      usedCount: Number(x.used_count),
      expiresAt: x.expires_at ? String(x.expires_at) : undefined,
      active: Number(x.active) === 1,
    };
  });
}

export async function getCoupon(code: string): Promise<Coupon | null> {
  const db = await getDb();
  const res = await db.execute("SELECT * FROM coupons WHERE code = ?", [code] as InArgs);
  if (res.rows.length === 0) return null;
  const x = res.rows[0] as unknown as Record<string, unknown>;
  return {
    code: String(x.code),
    type: x.type as "percent" | "fixed",
    valueCents: Number(x.value_cents),
    minSubtotalCents: Number(x.min_subtotal_cents),
    maxUses: x.max_uses ? Number(x.max_uses) : undefined,
    usedCount: Number(x.used_count),
    expiresAt: x.expires_at ? String(x.expires_at) : undefined,
    active: Number(x.active) === 1,
  };
}

export async function createCoupon(data: Coupon) {
  const db = await getDb();
  await db.execute(`INSERT INTO coupons (code, type, value_cents, min_subtotal_cents, max_uses, used_count, expires_at, active)
          VALUES (?, ?, ?, ?, ?, 0, ?, ?)`, [data.code, data.type, data.valueCents, data.minSubtotalCents, data.maxUses ?? null, data.expiresAt ?? null, data.active ? 1 : 0] as InArgs);
}

export async function updateCoupon(code: string, data: Partial<Coupon>) {
  const db = await getDb();
  const sets: string[] = [];
  const args: unknown[] = [];
  if (data.type !== undefined) { sets.push("type = ?"); args.push(data.type); }
  if (data.valueCents !== undefined) { sets.push("value_cents = ?"); args.push(data.valueCents); }
  if (data.minSubtotalCents !== undefined) { sets.push("min_subtotal_cents = ?"); args.push(data.minSubtotalCents); }
  if (data.maxUses !== undefined) { sets.push("max_uses = ?"); args.push(data.maxUses); }
  if (data.expiresAt !== undefined) { sets.push("expires_at = ?"); args.push(data.expiresAt); }
  if (data.active !== undefined) { sets.push("active = ?"); args.push(data.active ? 1 : 0); }
  if (sets.length === 0) return;
  args.push(code);
  await db.execute(`UPDATE coupons SET ${sets.join(", ")} WHERE code = ?`, args as InArgs);
}

export async function deleteCoupon(code: string) {
  const db = await getDb();
  await db.execute("DELETE FROM coupons WHERE code = ?", [code] as InArgs);
}

export async function validateCoupon(code: string, subtotalCents: number): Promise<{ valid: boolean; discountCents?: number; error?: string }> {
  const coupon = await getCoupon(code);
  if (!coupon) return { valid: false, error: "Cupom não encontrado" };
  if (!coupon.active) return { valid: false, error: "Cupom inativo" };
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) return { valid: false, error: "Cupom expirado" };
  if (coupon.maxUses !== undefined && coupon.usedCount >= coupon.maxUses) return { valid: false, error: "Cupom esgotado" };
  if (subtotalCents < coupon.minSubtotalCents) return { valid: false, error: `Valor mínimo para este cupom: R$ ${(coupon.minSubtotalCents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}` };

  let discountCents = 0;
  if (coupon.type === "percent") {
    discountCents = Math.round((subtotalCents * coupon.valueCents) / 100);
  } else {
    discountCents = coupon.valueCents;
  }
  if (discountCents > subtotalCents) discountCents = subtotalCents;
  return { valid: true, discountCents };
}
