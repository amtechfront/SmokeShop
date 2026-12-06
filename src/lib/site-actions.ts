import { getDb } from "@/lib/db";

// Server Action para config pública do cupom (usada no cliente via CupomModal)
export async function getPublicCouponConfig() {
  const db = await getDb();
  const [codeRes, discountRes] = await Promise.all([
    db.execute("SELECT value FROM site_settings WHERE key = ?", ["coupon_modal_code"] as any),
    db.execute("SELECT value FROM site_settings WHERE key = ?", ["coupon_modal_discount"] as any),
  ]);
  const code = codeRes.rows.length > 0 ? String(codeRes.rows[0].value) : "PRIMEIRACOMPRA";
  const discount = discountRes.rows.length > 0 ? Number(discountRes.rows[0].value) : 5;
  return { code, discount };
}
