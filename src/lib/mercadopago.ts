import "server-only";
import { MercadoPagoConfig, Payment, Preference } from "mercadopago";

let clientInstance: MercadoPagoConfig | null = null;

export function getMercadoPagoClient(): MercadoPagoConfig {
  if (!clientInstance) {
    const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!token) {
      throw new Error(
        "MERCADOPAGO_ACCESS_TOKEN não definido. Defina no .env.local (dev) ou nas Environment Variables da Vercel (produção) antes de iniciar o servidor.",
      );
    }
    clientInstance = new MercadoPagoConfig({ accessToken: token });
  }
  return clientInstance;
}

export { Payment, Preference };
