// TROQUE pelo número real (formato internacional com DDI, sem +)
export const WHATSAPP_PHONE = "5511999999999";

export function whatsappUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}
