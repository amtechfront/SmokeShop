/**
 * Proteção contra spam: limita pedidos com status "aguardando_confirmacao"
 * por IP e por e-mail, evitando que um mesmo usuário crie dezenas de pedidos
 * pendentes no modo WhatsApp.
 */

import { type InArgs } from "@libsql/client";
import { getDb } from "@/lib/db";
import { getClientIp } from "@/lib/client-ip";

export const LIMITE_PEDIDOS_PENDENTES_POR_IP = 5;
export const LIMITE_PEDIDOS_PENDENTES_POR_EMAIL = 5;

interface ResultadoLimite {
  ok: boolean;
  erro?: string;
}

export async function verificarLimitePedidosPendentes(
  reqHeaders: Headers,
  customerEmail: string,
): Promise<ResultadoLimite> {
  const db = await getDb();
  const ip = getClientIp(reqHeaders);

  // Conta pendentes por IP
  const porIp = await db.execute(
    `SELECT COUNT(*) as n FROM orders WHERE status = 'aguardando_confirmacao' AND customer_phone = ?`,
    [ip] as InArgs,
  );
  const nIp = Number(
    ((porIp.rows as unknown[])[0] as unknown as Record<string, unknown>).n ?? 0,
  );
  if (nIp >= LIMITE_PEDIDOS_PENDENTES_POR_IP) {
    return {
      ok: false,
      erro: `Limite de ${LIMITE_PEDIDOS_PENDENTES_POR_IP} pedidos pendentes por IP atingido. Tente novamente mais tarde.`,
    };
  }

  // Conta pendentes por e-mail
  const porEmail = await db.execute(
    `SELECT COUNT(*) as n FROM orders WHERE status = 'aguardando_confirmacao' AND customer_email = ?`,
    [customerEmail] as InArgs,
  );
  const nEmail = Number(
    ((porEmail.rows as unknown[])[0] as unknown as Record<string, unknown>).n ?? 0,
  );
  if (nEmail >= LIMITE_PEDIDOS_PENDENTES_POR_EMAIL) {
    return {
      ok: false,
      erro: `Limite de ${LIMITE_PEDIDOS_PENDENTES_POR_EMAIL} pedidos pendentes por e-mail atingido. Tente novamente mais tarde.`,
    };
  }

  return { ok: true };
}
