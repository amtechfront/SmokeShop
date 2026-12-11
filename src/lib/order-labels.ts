export const ORDER_STATUSES = [
  "aguardando_pagamento",
  "aguardando_confirmacao",
  "pagamento_confirmado",
  "em_separacao",
  "enviado",
  "entregue",
  "cancelado",
  "reembolsado",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  aguardando_pagamento: "Aguardando Pagamento",
  aguardando_confirmacao: "Aguardando Confirmação",
  pagamento_confirmado: "Pagamento Confirmado",
  em_separacao: "Em Separação",
  enviado: "Enviado / A Caminho",
  entregue: "Entregue",
  cancelado: "Cancelado",
  reembolsado: "Reembolsado / Devolução",
};

export const STATUS_COLOR: Record<OrderStatus, string> = {
  aguardando_pagamento: "bg-amber-100 text-amber-800 border-amber-200",
  aguardando_confirmacao: "bg-amber-100 text-amber-800 border-amber-200",
  pagamento_confirmado: "bg-blue-100 text-blue-800 border-blue-200",
  em_separacao: "bg-purple-100 text-purple-800 border-purple-200",
  enviado: "bg-blue-100 text-blue-900 border-blue-200",
  entregue: "bg-folha-100 text-folha-800 border-folha-200",
  cancelado: "bg-rose-100 text-rose-800 border-rose-200",
  reembolsado: "bg-slate-100 text-slate-800 border-slate-200",
};

export const CHANNEL_LABEL: Record<string, string> = {
  whatsapp: "WhatsApp",
  checkout: "Checkout (Mercado Pago)",
};

export function isOrderStatus(v: unknown): v is OrderStatus {
  return typeof v === "string" && (ORDER_STATUSES as readonly string[]).includes(v);
}

export const COUNTS_AS_SOLD: OrderStatus[] = ["pagamento_confirmado", "em_separacao", "enviado", "entregue"];
