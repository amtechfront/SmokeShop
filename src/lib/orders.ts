import "server-only";
import { randomBytes } from "node:crypto";
import { getDb } from "@/lib/db";
import { getProducts } from "@/lib/catalog";
import { MAX_QTY_PER_LINE } from "@/data/categories";
import type { OrderStatus } from "@/lib/order-labels";

export interface OrderLine {
  productId: string;
  productName: string;
  unit: string;
  quantity: number;
  unitCents: number;
}

export type Resolved =
  | { ok: true; lines: OrderLine[]; totalCents: number }
  | { ok: false; status: number; error: string };

const fail = (status: number, error: string): Resolved => ({ ok: false, status, error });

/**
 * Confere o que veio do navegador. Só aceitamos o código do produto e a quantidade:
 * nome, preço e estoque vêm sempre do banco.
 */
export async function resolveLines(incoming: unknown): Promise<Resolved> {
  const list: unknown[] = Array.isArray(incoming) ? incoming : [];
  if (list.length === 0 || list.length > 30) return fail(400, "Itens inválidos");

  const wanted = new Map<string, number>();
  for (const raw of list) {
    const { productId, quantity } = (raw ?? {}) as { productId?: unknown; quantity?: unknown };
    const qty = Number(quantity);
    if (typeof productId !== "string" || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY_PER_LINE) {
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

function newCode(): string {
  return Array.from(randomBytes(6), (b) => ALPHABET[b % ALPHABET.length]).join("");
}

export async function createOrder(lines: OrderLine[], totalCents: number) {
  const db = await getDb();
  const now = new Date().toISOString();

  for (let attempt = 0; attempt < 5; attempt++) {
    const id = newCode();
    const tx = await db.transaction("write");
    try {
      await tx.execute({
        sql: "INSERT INTO orders (id, channel, status, total_cents, created_at) VALUES (?, 'whatsapp', 'aguardando_contato', ?, ?)",
        args: [id, totalCents, now],
      });
      for (const l of lines) {
        await tx.execute({
          sql: "INSERT INTO order_items (order_id, product_id, product_name, unit, quantity, unit_cents) VALUES (?, ?, ?, ?, ?, ?)",
          args: [id, l.productId, l.productName, l.unit, l.quantity, l.unitCents],
        });
      }
      await tx.commit();
      return { id };
    } catch (err) {
      await tx.rollback();
      if (!String(err).includes("UNIQUE")) throw err; // código repetido (raro): tenta outro
    } finally {
      tx.close();
    }
  }
  throw new Error("Não foi possível gerar o código do pedido");
}

const COUNTS_AS_SOLD: OrderStatus[] = ["pago", "enviado"];

/**
 * Muda o status e acerta o estoque numa transação: baixa uma única vez quando o pedido
 * vira "pago" (ou "enviado") e devolve se ele for cancelado depois.
 */
export async function setOrderStatus(id: string, next: OrderStatus) {
  const db = await getDb();
  const tx = await db.transaction("write");
  try {
    const order = (await tx.execute({ sql: "SELECT stock_applied FROM orders WHERE id = ?", args: [id] })).rows[0];
    if (!order) {
      await tx.rollback();
      return { ok: false as const, error: "Pedido não encontrado" };
    }

    const applied = Number(order.stock_applied) === 1;
    const shouldApply = COUNTS_AS_SOLD.includes(next);
    if (shouldApply !== applied) {
      const items = await tx.execute({ sql: "SELECT product_id, quantity FROM order_items WHERE order_id = ?", args: [id] });
      for (const it of items.rows) {
        await tx.execute({
          sql: shouldApply
            ? "UPDATE products SET stock = MAX(stock - ?, 0) WHERE id = ?"
            : "UPDATE products SET stock = stock + ? WHERE id = ?",
          args: [Number(it.quantity), String(it.product_id)],
        });
      }
    }

    await tx.execute({
      sql: `UPDATE orders SET status = ?, stock_applied = ?,
            paid_at = CASE WHEN ? THEN COALESCE(paid_at, ?) ELSE paid_at END WHERE id = ?`,
      args: [next, shouldApply ? 1 : 0, shouldApply ? 1 : 0, new Date().toISOString(), id],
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

export function orderMessage(code: string, lines: OrderLine[], totalCents: number): string {
  const brl = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const items = lines.map((l) => `- ${l.quantity}x ${l.productName} (${l.unit}) = ${brl(l.unitCents * l.quantity)}`).join("\n");
  return `Olá! Fiz o pedido #${code} no site:\n${items}\nTotal: ${brl(totalCents)}`;
}
