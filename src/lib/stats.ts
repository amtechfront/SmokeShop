import "server-only";
import { getDb } from "@/lib/db";
import { getProducts } from "@/lib/catalog";

const SOLD_STATUSES = ["pago", "enviado"] as const;

export interface ProductStat {
  id: string;
  name: string;
  slug: string;
  category: string;
  unitsSold: number;
  revenueCents: number;
  stock: number;
  available: boolean;
}

export interface DashboardStats {
  totalOrders: number;
  paidOrders: number;
  totalRevenueCents: number;
  waitingOrders: number;
  topProducts: ProductStat[];
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const db = await getDb();

  const ordersResult = await db.execute("SELECT id, status, total_cents FROM orders");
  const orderRows = ordersResult.rows as unknown as Array<{ id: string; status: string; total_cents: number }>;

  const paidOrders = orderRows.filter((o) => SOLD_STATUSES.includes(o.status as (typeof SOLD_STATUSES)[number]));
  const totalRevenueCents = paidOrders.reduce((sum, o) => sum + o.total_cents, 0);

  // Produtos mais vendidos (somente pedidos pagos/enviados)
  const itemsResult = await db.execute(`
    SELECT product_id, product_name, SUM(quantity) as qty
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    WHERE o.status IN ('pago', 'enviado')
    GROUP BY product_id, product_name
    ORDER BY qty DESC
    LIMIT 10
  `);
  const itemRows = itemsResult.rows as unknown as Array<{ product_id: string; product_name: string; qty: number }>;

  const products = await getProducts();
  const productMap = new Map(products.map((p) => [p.id, p]));

  const topProducts: ProductStat[] = itemRows.map((it) => {
    const p = productMap.get(it.product_id);
    return {
      id: it.product_id,
      name: it.product_name,
      slug: p?.slug ?? "",
      category: p?.category ?? "",
      unitsSold: it.qty,
      revenueCents: Math.round((it.qty * (p?.price ?? 0)) * 100),
      stock: p?.stock ?? 0,
      available: p?.available ?? false,
    };
  });

  return {
    totalOrders: orderRows.length,
    paidOrders: paidOrders.length,
    totalRevenueCents,
    waitingOrders: orderRows.filter((o) => o.status === "aguardando_contato").length,
    topProducts,
  };
}

export async function getConfig(): Promise<Record<string, string>> {
  const db = await getDb();
  const rows = await db.execute("SELECT key, value FROM config");
  const result: Record<string, string> = {};
  for (const r of rows.rows as unknown as Array<{ key: string; value: string }>) {
    result[r.key] = r.value;
  }
  return result;
}
