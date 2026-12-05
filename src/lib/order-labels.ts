export const ORDER_STATUSES = [
  "aguardando_pagamento",
  "aguardando_contato",
  "pago",
  "enviado",
  "recusado",
  "cancelado",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  aguardando_pagamento: "Aguardando pagamento",
  aguardando_contato: "Aguardando contato",
  pago: "Pago",
  enviado: "Enviado",
  recusado: "Pagamento recusado",
  cancelado: "Cancelado",
};

export const CHANNEL_LABEL: Record<string, string> = {
  site: "Site (Mercado Pago)",
  whatsapp: "WhatsApp",
};

export function isOrderStatus(v: unknown): v is OrderStatus {
  return typeof v === "string" && (ORDER_STATUSES as readonly string[]).includes(v);
}
