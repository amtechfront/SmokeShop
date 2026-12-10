import "server-only";
import { type InArgs } from "@libsql/core/api";
import { randomBytes } from "node:crypto";
import { getDb } from "@/lib/db";
import { getProducts } from "@/lib/catalog";
import { MAX_QTY_PER_LINE } from "@/data/categories";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit-log";
import type { OrderStatus } from "@/lib/order-labels";
import { COUNTS_AS_SOLD } from "@/lib/order-labels";

export interface OrderLine {
  productId: string;
  productName: string;
  unit: string;
  quantity: number;
  unitCents: number;
  variantLabel?: string;
}

export type Resolved =
  | { ok: true; lines: OrderLine[]; totalCents: number }
  | { ok: false; status: number; error: string };

const fail = (status: number, error: string): Resolved => ({ ok: false, status, error });

export async function resolveLines(incoming: unknown): Promise<Resolved> {
  const list: unknown[] = Array.isArray(incoming) ? incoming : [];
  if (list.length === 0 || list.length > 30) return fail(400, "Itens inválidos");

  const wanted = new Map<string, number>();
  for (const raw of list) {
    const { productId, quantity } = (raw ?? {}) as { productId?: unknown; quantity?: unknown };
    // productId deve ser string alfanumérica com traço/underlines, tamanho 4-64 chars
    if (
      typeof productId !== "string" ||
      !/^[A-Za-z0-9_-]{4,64}$/.test(productId)
    ) {
      return fail(400, "Itens inválidos");
    }
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY_PER_LINE) {
      return fail(400, "Itens inválidos");
    }
    wanted.set(productId, (wanted.get(productId) ?? 0) + qty);
  }

  const products = await getProducts();
  const lines: OrderLine[] = [];
  for (const [id, quantity] of wanted) {
    const p = products.find((x) => x.id === id);
    if (!p || !p.available) return fail(400, "Produto indisponível");
    if (quantity > p.stock) return fail(409, `${p.name} não tem estoque suficiente`);
    lines.push({ productId: p.id, productName: p.name, unit: p.unit, quantity, unitCents: Math.round(p.price * 100) });
  }

  const totalCents = lines.reduce((sum, l) => sum + l.unitCents * l.quantity, 0);
  return { ok: true, lines, totalCents };
}

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
// 10 caracteres sobre alfabeto de 32 símbolos ≈ 32^10 (~1.1e15 combinações),
// muito acima dos 6 caracteres anteriores (~32^6 ≈ 1.07e9). Reduz o risco de
// enumeração/IDOR leve de IDs de pedido quando o rate limit é contornado.
function newCode(): string {
  return Array.from(randomBytes(10), (b) => ALPHABET[b % ALPHABET.length]).join("");
}

export interface CreateOrderInput {
  lines: OrderLine[];
  totalCents: number;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  shippingAddress?: string;
  channel?: string;
  couponCode?: string;
  couponDiscountCents?: number;
}

export async function createOrder(input: CreateOrderInput, ip = "unknown") {
  const db = await getDb();
  const now = new Date().toISOString();
  const {
    lines,
    totalCents,
    customerName = "",
    customerPhone = "",
    customerEmail = "",
    shippingAddress = "",
    channel = "whatsapp",
    couponCode,
    couponDiscountCents = 0,
  } = input;

  for (let attempt = 0; attempt < 5; attempt++) {
    const id = newCode();
    const code = id;
    const tx = await db.transaction("write");
    try {
      await tx.execute({
        sql: `INSERT INTO orders (id, code, channel, status, total_cents, customer_name, customer_phone, customer_email, shipping_address, created_at)
              VALUES (?, ?, ?, 'aguardando_pagamento', ?, ?, ?, ?, ?, ?)`,
        args: [id, code, channel, totalCents, customerName, customerPhone, customerEmail, shippingAddress, now] as InArgs,
      });

      // Validação de estoque DENTRO da transação (evita race condition / venda excessiva
      // sob concorrência: dois pedidos simultâneos não passam ambos para o mesmo produto).
      // Uma única consulta WHERE id IN (...) substitui o loop N+1 de SELECTs de estoque.
      const productIds = lines.map((l) => l.productId);
      const placeholders = productIds.map(() => "?").join(", ");
      const stockCheck = await tx.execute({
        sql: `SELECT id, stock FROM products WHERE id IN (${placeholders})`,
        args: productIds as InArgs,
      });
      const stockById = new Map(
        (stockCheck.rows as unknown[]).map((r) => {
          const x = r as unknown as Record<string, unknown>;
          return [String(x.id), Number(x.stock)];
        }),
      );
      for (const l of lines) {
        const available = stockById.get(l.productId) ?? 0;
        if (available < l.quantity) {
          await tx.rollback();
          throw new Error(`Estoque insuficiente para ${l.productName}`);
        }
      }

      for (const l of lines) {
        await tx.execute({
          sql: "INSERT INTO order_items (order_id, product_id, product_name, unit, quantity, unit_cents, variant_label) VALUES (?, ?, ?, ?, ?, ?, ?)",
          args: [id, l.productId, l.productName, l.unit, l.quantity, l.unitCents, l.variantLabel ?? ""] as InArgs,
        });
      }
      if (couponCode && couponDiscountCents > 0) {
        await tx.execute({
          sql: "UPDATE coupons SET used_count = used_count + 1 WHERE code = ? AND active = 1",
          args: [couponCode] as InArgs,
        });
      }
      await tx.commit();
      // Auditoria fora da transação: gravar em outra conexão com a transação aberta dá "database is locked".
      if (couponCode && couponDiscountCents > 0) {
        await logAudit({ action: "cupom_usado", targetId: couponCode, details: `Pedido #${id} - desconto ${couponDiscountCents} centavos`, ip }).catch(() => undefined);
      }
      return { id };
    } catch (err) {
      await tx.rollback();
      if (!String(err).includes("UNIQUE")) throw err;
    } finally {
      tx.close();
    }
  }
  throw new Error("Não foi possível gerar o código do pedido");
}

/** Versão do painel: só o administrador logado pode mudar o status. */
export async function setOrderStatus(id: string, next: OrderStatus, trackingCode?: string, ip = "unknown") {
  await requireAdmin();
  return applyOrderStatus(id, next, trackingCode, ip);
}

/**
 * Aplica a mudança de status sem checar sessão de admin.
 * Usada pelo webhook do Mercado Pago, que chega sem cookie de login.
 * Nunca chame direto de uma ação aberta ao público.
 */
export async function applyOrderStatus(id: string, next: OrderStatus, trackingCode?: string, ip = "unknown") {
  const db = await getDb();
  const tx = await db.transaction("write");
  try {
    const order = (await tx.execute({ sql: "SELECT stock_applied, stock_restored FROM orders WHERE id = ?", args: [id] as InArgs })).rows[0];
    if (!order) {
      await tx.rollback();
      return { ok: false as const, error: "Pedido não encontrado" };
    }

    const applied = Number(order.stock_applied) === 1;
    const restored = Number(order.stock_restored) === 1;
    const shouldApply = COUNTS_AS_SOLD.includes(next);
    const shouldRestore = ["cancelado", "reembolsado"].includes(next);

    if (shouldApply && !applied) {
      const items = await tx.execute({ sql: "SELECT product_id, quantity FROM order_items WHERE order_id = ?", args: [id] as InArgs });
      for (const it of items.rows) {
        await tx.execute({
          sql: "UPDATE products SET stock = MAX(stock - ?, 0) WHERE id = ?",
          args: [Number(it.quantity), String(it.product_id)] as InArgs,
        });
      }
    }

    // Só devolve ao estoque o que realmente saiu dele. Pedido cancelado sem nunca ter sido pago
    // (pagamento recusado, abandonado) não baixou estoque, então não pode devolver nada.
    const mustRestore = shouldRestore && applied && !restored;
    if (mustRestore) {
      const items = await tx.execute({ sql: "SELECT product_id, quantity FROM order_items WHERE order_id = ?", args: [id] as InArgs });
      for (const it of items.rows) {
        await tx.execute({
          sql: "UPDATE products SET stock = stock + ? WHERE id = ?",
          args: [Number(it.quantity), String(it.product_id)] as InArgs,
        });
      }
    }

    const fields: string[] = ["status = ?"];
    const args: unknown[] = [next];

    if (shouldApply) {
      fields.push("stock_applied = 1");
      fields.push("paid_at = COALESCE(paid_at, ?)");
      args.push(new Date().toISOString());
    }
    if (mustRestore) {
      fields.push("stock_restored = 1");
    }
    if (trackingCode !== undefined && next === "enviado") {
      fields.push("tracking_code = ?");
      args.push(trackingCode);
    }

    args.push(id);

    await tx.execute({
      sql: `UPDATE orders SET ${fields.join(", ")} WHERE id = ?`,
      args: args as InArgs,
    });

    await tx.commit();
    // Auditoria depois do commit. Antes ela rodava dentro da transação, dava "database is locked"
    // e desfazia a mudança de status (isso derrubava até a confirmação pelo webhook).
    await logAudit({ action: `status_${next}`, targetId: id, details: `Pedido #${id} mudado para ${next}`, ip }).catch(() => undefined);
    return { ok: true as const };
  } catch (err) {
    await tx.rollback();
    throw err;
  } finally {
    tx.close();
  }
}

export interface OrderSummary {
  id: string;
  channel: string;
  status: string;
  totalCents: number;
  customerName: string;
  customerPhone: string;
  createdAt: string;
  itemCount: number;
}

export async function getOrders({ status, q }: { status?: string; q?: string }): Promise<OrderSummary[]> {
  await requireAdmin();
  const db = await getDb();
  let sql = `
    SELECT o.id, o.channel, o.status, o.total_cents, o.customer_name, o.customer_phone, o.created_at,
           COUNT(oi.id) AS item_count
    FROM orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
  `;
  const conditions: string[] = [];
  const args: unknown[] = [];

  if (status) {
    conditions.push("o.status = ?");
    args.push(status);
  }
  if (q) {
    conditions.push("(o.id LIKE ? OR o.customer_name LIKE ? OR o.customer_phone LIKE ?)");
    args.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }

  if (conditions.length > 0) {
    sql += " WHERE " + conditions.join(" AND ");
  }

  sql += " GROUP BY o.id ORDER BY o.created_at DESC";

  const res = await db.execute(sql, args as InArgs);
  return (res.rows as unknown[]).map((r) => {
    const x = r as unknown as Record<string, unknown>;
    return {
      id: String(x.id),
      channel: String(x.channel),
      status: String(x.status),
      totalCents: Number(x.total_cents),
      customerName: String(x.customer_name ?? ""),
      customerPhone: String(x.customer_phone ?? ""),
      createdAt: String(x.created_at),
      itemCount: Number(x.item_count),
    };
  });
}

export interface OrderDetail extends OrderSummary {
  trackingCode: string;
  customerEmail: string;
  shippingAddress: string;
  stockApplied: boolean;
  stockRestored: boolean;
  paidAt?: string;
  items: Array<{
    productName: string;
    unit: string;
    quantity: number;
    unitCents: number;
    variantLabel: string;
  }>;
}

export async function getOrder(id: string): Promise<OrderDetail | null> {
  await requireAdmin();
  const db = await getDb();
  const orderRes = await db.execute("SELECT * FROM orders WHERE id = ?", [id] as InArgs);
  if (orderRes.rows.length === 0) return null;
  const o = orderRes.rows[0] as unknown as Record<string, unknown>;

  const itemsRes = await db.execute("SELECT * FROM order_items WHERE order_id = ?", [id] as InArgs);
  const items = (itemsRes.rows as unknown[]).map((it) => {
    const r = it as unknown as Record<string, unknown>;
    return {
      productName: String(r.product_name),
      unit: String(r.unit),
      quantity: Number(r.quantity),
      unitCents: Number(r.unit_cents),
      variantLabel: String(r.variant_label ?? ""),
    };
  });

  return {
    id: String(o.id),
    channel: String(o.channel),
    status: String(o.status),
    totalCents: Number(o.total_cents),
    trackingCode: String(o.tracking_code ?? ""),
    customerName: String(o.customer_name ?? ""),
    customerPhone: String(o.customer_phone ?? ""),
    customerEmail: String(o.customer_email ?? ""),
    shippingAddress: String(o.shipping_address ?? ""),
    stockApplied: Number(o.stock_applied) === 1,
    stockRestored: Number(o.stock_restored) === 1,
    createdAt: String(o.created_at),
    paidAt: o.paid_at ? String(o.paid_at) : undefined,
    itemCount: items.length,
    items,
  };
}

export function orderMessage(code: string, lines: OrderLine[], totalCents: number): string {
  const brl = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const items = lines.map((l) => `- ${l.quantity}x ${l.productName} (${l.unit}) = ${brl(l.unitCents * l.quantity)}`).join("\\n");
  return `Olá! Fiz o pedido #${code} no site:\\n${items}\\nTotal: ${brl(totalCents)}`;
}
