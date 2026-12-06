export const ORDER_STATUSES = ["aguardando_contato", "pago", "enviado", "cancelado"] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  aguardando_contato: "Aguardando contato",
  pago: "Pago",
  enviado: "Enviado",
  cancelado: "Cancelado",
};

export const CHANNEL_LABEL: Record<string, string> = {
  whatsapp: "WhatsApp",
};

export function isOrderStatus(v: unknown): v is OrderStatus {
  return typeof v === "string" && (ORDER_STATUSES as readonly string[]).includes(v);
}
