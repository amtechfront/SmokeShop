/**
 * Modo de fechamento de pedido. Controlado pela variável de ambiente PAYMENT_MODE.
 *
 * - "mercadopago" (padrão): checkout pelo Mercado Pago, exatamente como o SmokeShop
 *   sempre funcionou.
 * - "whatsapp": checkout cria o pedido sem Mercado Pago e abre o WhatsApp com a
 *   mensagem pronta.
 *
 * Qualquer outro valor (ou ausência da variável) cai em "mercadopago".
 */

export type PaymentMode = "mercadopago" | "whatsapp";

export function getPaymentMode(): PaymentMode {
  const v = (process.env.PAYMENT_MODE ?? "").trim().toLowerCase();
  if (v === "whatsapp") return "whatsapp";
  return "mercadopago";
}

export function isMercadoPagoMode(): boolean {
  return getPaymentMode() === "mercadopago";
}

export function isWhatsappMode(): boolean {
  return getPaymentMode() === "whatsapp";
}
