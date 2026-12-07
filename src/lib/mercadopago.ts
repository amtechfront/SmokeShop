import "server-only";
import { MercadoPagoConfig, Payment, Preference } from "mercadopago";

let clientInstance: MercadoPagoConfig | null = null;

/**
 * Valida o formato básico do Access Token do Mercado Pago sem vazar o valor.
 * Tokens de teste começam com "TEST-"; de produção com "APP_USR-".
 */
function isValidTokenFormat(token: string): boolean {
  return token.startsWith("TEST-") || token.startsWith("APP_USR-");
}

export function getMercadoPagoClient(): MercadoPagoConfig {
  if (!clientInstance) {
    const rawToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!rawToken) {
      throw new Error(
        "MERCADOPAGO_ACCESS_TOKEN não definido. Defina no .env.local (dev) ou nas Environment Variables da Vercel (produção) antes de iniciar o servidor.",
      );
    }
    const token = rawToken.trim();
    if (!token) {
      throw new Error(
        "MERCADOPAGO_ACCESS_TOKEN está vazio ou contém apenas espaços. Verifique as variáveis de ambiente.",
      );
    }
    if (!isValidTokenFormat(token)) {
      throw new Error(
        "MERCADOPAGO_ACCESS_TOKEN tem formato inesperado. Esperado TEST- (sandbox) ou APP_USR- (produção). Verifique se não copiou uma Public Key por engano.",
      );
    }
    clientInstance = new MercadoPagoConfig({ accessToken: token });
  }
  return clientInstance;
}

export { Payment, Preference };
