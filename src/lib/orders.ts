import "server-only";
import { randomBytes } from "node:crypto";
import { getDb } from "@/lib/db";
import { findVariantById } from "@/lib/catalog";
import type { OrderStatus } from "@/lib/order-labels";
import type { Size } from "@/types";

export type Channel = "site" | "whatsapp";

export interface OrderLine {
  key: string;
  variantId: string;
  productName: string;
  details: string;
  size: Size;
  quantity: number;
  unitCents: number;
}

export type Resolved =
  | { ok: true; lines: OrderLine[]; totalCents: number }
  | { ok: false; status: number; error: string };

const fail = (status: number, error: string): Resolved => ({ ok: false, status, error });
const MAX_QTY_PER_LINE = 10;

export async function resolveLines(incoming: unknown): Promise<Resolved> {
  const list: unknown[] = Array.isArray(incoming) ? incoming : [];
  if (list.length === 0 || list.length > 20) return fail(400, "Itens inválidos");
  const wanted = new Map<string, number>();
  for (const raw of list) {
    const { variantId, quantity } = (raw ?? {}) as { variantId?: unknown; quantity?: unknown };
    const qty = Number(quantity);
    if (typeof variantId !== "string" || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY_PER_LINE) {
      return fail(400, "Itens inválidos");
    }
    wanted.set(variantId, (wanted.get(variantId) ?? 0) + qty);
  }
  const lines: OrderLine[] = [];
  for (const [key, quantity] of wanted) {
    const found = await findVariantById(key);
    if (!found || !found.product.available) return fail(400, "Produto indisponível");
    lines.push({
      key,
      variantId: found.variant.id,
      productName: found.product.name,
      details: "",
      size: found.variant.size,
      quantity,
      unitCents: Math.round(found.product.price * 100),
    });
  }
  const demand = new Map<string, number>();
  for (const l of lines) demand.set(l.variantId, (demand.get(l.variantId) ?? 0) + l.quantity);
  for (const [variantId, total] of demand) {
    const found = await findVariantById(variantId);
    if (!found || total > found.variant.stock) {
      const name = found ? `${found.product.name} (${found.variant.size})` : "Produto";
      return fail(409, `${name} não tem estoque suficiente`);
    }
  }
  const totalCents = lines.reduce((sum, l) => sum + l.unitCents * l.quantity, 0);
  return { ok: true, lines, totalCents };
}

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
function newCode(): string {
  const bytes = randomBytes(6);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

export async function createOrder(channel: Channel, lines: OrderLine[], totalCents: number) {
  const db = await getDb();
  const status: OrderStatus = channel === "site" ? "aguardando_pagamento" : "aguardando_contato";
  const now = new Date().toISOString();
  for (let attempt = 0; attempt < 5; attempt++) {
    const id = newCode();
    const tx = await db.transaction("write");
    try {
      for (const l of lines) {
        const stockCheck = await tx.execute({
          sql: "SELECT stock FROM variants WHERE id = ?",
          args: [l.variantId],
        });
        const row = stockCheck.rows[0];
        const available = row ? Number(row.stock) : 0;
        if (available < l.quantity) {
          await tx.rollback();
          return { error: `Estoque insuficiente para ${l.productName} (tam. ${l.size})` };
        }
      }
      await tx.execute({
        sql: "INSERT INTO orders (id, channel, status, total_cents, created_at) VALUES (?, ?, ?, ?, ?)",
        args: [id, channel, status, totalCents, now],
      });
      for (const l of lines) {
        await tx.execute({
          sql: `INSERT INTO order_items (order_id, variant_id, product_name, details, size, quantity, unit_cents)
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
          args: [id, l.variantId, l.productName, l.details, l.size, l.quantity, l.unitCents],
        });
      }
      await tx.commit();
      return { id, status };
    } catch (err) {
      await tx.rollback();
      if (!String(err).includes("UNIQUE")) throw err;
    } finally {
      tx.close();
    }
  }
  throw new Error("Não foi possível gerar o código do pedido");
}

const COUNTS_AS_SOLD: OrderStatus[] = ["pago", "enviado"];

export async function setOrderStatus(id: string, next: OrderStatus, paymentId?: string | null) {
  const db = await getDb();
  const tx = await db.transaction("write");
  try {
    const found = await tx.execute({ sql: "SELECT status, stock_applied FROM orders WHERE id = ?", args: [id] });
    const order = found.rows[0];
    if (!order) {
      await tx.rollback();
      return { ok: false as const, error: "Pedido não encontrado" };
    }
    const applied = Number(order.stock_applied) === 1;
    const shouldApply = COUNTS_AS_SOLD.includes(next);
    let nowApplied = applied;
    if (shouldApply !== applied) {
      const items = await tx.execute({ sql: "SELECT variant_id, quantity FROM order_items WHERE order_id = ?", args: [id] });
      for (const it of items.rows) {
        await tx.execute({
          sql: shouldApply
            ? "UPDATE variants SET stock = MAX(stock - ?, 0) WHERE id = ?"
            : "UPDATE variants SET stock = stock + ? WHERE id = ?",
          args: [Number(it.quantity), String(it.variant_id)],
        });
      }
      nowApplied = shouldApply;
    }
    await tx.execute({
      sql: `UPDATE orders
            SET status = ?, stock_applied = ?, mp_payment_id = COALESCE(?, mp_payment_id),
                paid_at = CASE WHEN ? THEN COALESCE(paid_at, ?) ELSE paid_at END
            WHERE id = ?`,
      args: [next, nowApplied ? 1 : 0, paymentId ?? null, shouldApply ? 1 : 0, new Date().toISOString(), id],
    });
    await tx.commit();
    return { ok: true as const };
  } catch (err) {
    await tx.rollback();
    throw err;
  } finally {
    tx.close();
  }
}

export function statusFromPayment(mpStatus: string | undefined): OrderStatus | null {
  switch (mpStatus) {
    case "approved":
      return "pago";
    case "rejected":
      return "recusado";
    case "cancelled":
    case "refunded":
    case "charged_back":
      return "cancelado";
    default:
      return null;
  }
}

export function orderMessage(code: string, lines: OrderLine[], totalCents: number): string {
  const brl = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const items = lines
    .map((l) => `- ${l.quantity}x ${l.productName} (${l.size}) = ${brl(l.unitCents * l.quantity)}`)
    .join("\n");
  return `Olá! Fiz o pedido #${code} na tabacaria:\n${items}\nTotal: ${brl(totalCents)}`;
}
