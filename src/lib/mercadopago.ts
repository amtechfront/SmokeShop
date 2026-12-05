import "server-only";
import { MercadoPagoConfig, Payment, Preference } from "mercadopago";

if (!process.env.MERCADOPAGO_ACCESS_TOKEN) {
  throw new Error("MERCADOPAGO_ACCESS_TOKEN não definido. Defina no .env.local antes de iniciar o servidor.");
}

export const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN,
});

export { Payment, Preference };
