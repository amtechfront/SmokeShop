import { Resend } from "resend";

let resend: Resend | null = null;

function getResend(): Resend | null {
  if (!resend) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) return null;
    resend = new Resend(apiKey);
  }
  return resend;
}

export interface EmailSendResult {
  success: boolean;
  id?: string;
  error?: string;
}

/**
 * Envia email de confirmação de pedido aprovado.
 * Em desenvolvimento sem domínio verificado, usa o endereço de teste
 * da Resend (onboarding@resend.dev).
 */
export async function sendOrderConfirmedEmail(opts: {
  to: string;
  orderId: string;
  totalCents: number;
  channel?: string;
}): Promise<EmailSendResult> {
  const client = getResend();
  if (!client) {
    return { success: false, error: "RESEND_API_KEY não configurada" };
  }

  const totalReais = (opts.totalCents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  try {
    const { data, error } = await client.emails.send({
      from: "SmokeShop <onboarding@resend.dev>",
      to: [opts.to],
      subject: `Pedido confirmado #${opts.orderId}`,
      html: `
        <h1>Pedido confirmado! 🎉</h1>
        <p>Seu pedido <strong>#${opts.orderId}</strong> foi aprovado.</p>
        <p><strong>Total:</strong> ${totalReais}</p>
        <p><strong>Canal:</strong> ${opts.channel ?? "mercadopago"}</p>
        <p>Obrigado pela compra na SmokeShop!</p>
      `,
    });

    if (error) {
      return { success: false, error: String(error) };
    }

    return { success: true, id: data?.id };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}
