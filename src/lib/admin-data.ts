import "server-only";
import { getOrders as _getOrders, getOrder as _getOrder } from "@/lib/orders";
import type { OrderStatus } from "@/lib/order-labels";

const COUNTS_AS_SOLD: OrderStatus[] = ["pagamento_confirmado", "em_separacao", "enviado", "entregue"];

export async function listOrders(status?: OrderStatus) {
  const result = await _getOrders({ status });
  return result.map((o) => ({
    id: o.id,
    channel: o.channel,
    status: o.status,
    totalCents: o.totalCents,
    customerName: o.customerName,
    customerPhone: o.customerPhone,
    createdAt: o.createdAt,
    itemCount: o.itemCount,
  }));
}

export async function orderSummary() {
  const all = await _getOrders({});
  const waiting = all.filter((o) => o.status === "aguardando_pagamento").length;
  const paid = all.filter((o) => COUNTS_AS_SOLD.includes(o.status as OrderStatus)).length;
  const paidCents = all.filter((o) => COUNTS_AS_SOLD.includes(o.status as OrderStatus)).reduce((sum, o) => sum + o.totalCents, 0);
  return { waiting, paid, paidCents };
}

export async function getOrder(id: string) {
  const detail = await _getOrder(id);
  if (!detail) return null;
  return {
    order: {
      id: detail.id,
      channel: detail.channel,
      status: detail.status,
      totalCents: detail.totalCents,
      customerName: detail.customerName,
      customerPhone: detail.customerPhone,
      createdAt: detail.createdAt,
      trackingCode: detail.trackingCode,
      customerEmail: detail.customerEmail,
      shippingAddress: detail.shippingAddress,
      stockApplied: detail.stockApplied,
    },
    items: detail.items,
    stockApplied: detail.stockApplied,
  };
}
