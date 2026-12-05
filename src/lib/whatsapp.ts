// Numero de contato para finalizacao de pedido.
// Em producao, defina NEXT_PUBLIC_WHATSAPP_PHONE no .env.local (formato internacional com DDI, sem +).
export const WHATSAPP_PHONE = process.env.NEXT_PUBLIC_WHATSAPP_PHONE || "5511999999999";

export function whatsappUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}
