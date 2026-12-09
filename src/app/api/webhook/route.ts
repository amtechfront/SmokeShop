import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { mpSignatureIsValid } from "@/lib/mp-signature";
import { applyOrderStatus } from "@/lib/orders";
import { logSecurityEvent } from "@/lib/security-log";
import { sendOrderConfirmedEmail } from "@/lib/email";
import { getDb } from "@/lib/db";
import { getMercadoPagoClient, Payment } from "@/lib/mercadopago";
import type { InArgs } from "@libsql/client";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const SECRET = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!SECRET) {
    await logSecurityEvent({
      eventType: "webhook_missing_secret",
      path: "/api/webhook",
      description: "Webhook do Mercado Pago chamado sem MERCADOPAGO_WEBHOOK_SECRET configurado.",
      severity: "high",
      metadata: { ip: req.headers.get("x-forwarded-for") ?? "unknown" },
    });
    return NextResponse.json({ error: "Erro interno do servidor." }, { status: 500 });
  }

  let rl;
  try {
    rl = await rateLimit(req.headers);
  } catch {
    rl = { ok: true, remaining: 0, resetAt: 0, ip: "unknown", banned: false };
  }
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Muitas requisições. Tente novamente em 1 minuto.", banned: rl.banned },
      { status: 429 },
    );
  }
  const signature = req.headers.get("x-signature") ?? "";
  const requestId = req.headers.get("x-request-id") ?? "";

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    await logSecurityEvent({
      eventType: "webhook_invalid_json",
      path: "/api/webhook",
      description: "Webhook do Mercado Pago com JSON inválido",
      severity: "medium",
      metadata: { ip: req.headers.get("x-forwarded-for") ?? "unknown" },
    });
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const dataId = (body as { data?: { id?: string } })?.data?.id;
  if (!dataId || typeof dataId !== "string") {
    await logSecurityEvent({
      eventType: "webhook_missing_fields",
      path: "/api/webhook",
      description: "Webhook do Mercado Pago sem data.id",
      severity: "medium",
      metadata: { ip: req.headers.get("x-forwarded-for") ?? "unknown" },
    });
    return NextResponse.json({ error: "Campos obrigatórios ausentes" }, { status: 401 });
  }
  const tsMatch = signature.match(/ts=(\d+)/);
  if (!tsMatch) {
    await logSecurityEvent({
      eventType: "webhook_missing_fields",
      path: "/api/webhook",
      description: "Webhook do Mercado Pago sem data.id ou timestamp",
      severity: "medium",
      metadata: { ip: req.headers.get("x-forwarded-for") ?? "unknown" },
    });
    return NextResponse.json({ error: "Campos obrigatórios ausentes" }, { status: 401 });
  }

  const dataIdStr = dataId as string;

  if (!mpSignatureIsValid({ secret: SECRET as string, signature, requestId, dataId: dataIdStr })) {
    await logSecurityEvent({
      eventType: "webhook_invalid_signature",
      path: "/api/webhook",
      description: "Webhook do Mercado Pago com assinatura inválida",
      severity: "high",
      metadata: { ip: req.headers.get("x-forwarded-for") ?? "unknown", dataId: dataIdStr },
    });
    return NextResponse.json({ error: "Assinatura inválida" }, { status: 401 });
  }

  const ts = Number(tsMatch[1]) * 1000;
  const now = Date.now();
  if (Math.abs(now - ts) > 5 * 60 * 1000) {
    await logSecurityEvent({
      eventType: "webhook_replay",
      path: "/api/webhook",
      description: "Webhook do Mercado Pago fora da janela de tempo (replay)",
      severity: "high",
      metadata: { ip: req.headers.get("x-forwarded-for") ?? "unknown", dataId },
    });
    return NextResponse.json({ error: "Timestamp fora da janela permitida" }, { status: 401 });
  }

  const tipo = (body as { type?: string })?.type;
  const action = (body as { action?: string })?.action;

  // O Mercado Pago avisa a aprovação em "payment.updated"; "payment.created" costuma chegar ainda pendente.
  if (tipo === "payment" && (action === "payment.created" || action === "payment.updated")) {
    const paymentId = (body as { data?: { id?: string } })?.data?.id;
    try {
      const client = getMercadoPagoClient();
      const payment = await new Payment(client).get({ id: String(paymentId) });
      const externalReference = String(payment.external_reference ?? "");
      const orderId = externalReference.replace(/^smokeshop_/, "");

      if (!orderId) {
        return NextResponse.json({ ok: true });
      }

      const statusMp = String(payment.status);
      let statusLoja: "aguardando_pagamento" | "pagamento_confirmado" | "enviado" | "cancelado";
      if (statusMp === "approved") statusLoja = "pagamento_confirmado";
      else if (statusMp === "rejected" || statusMp === "cancelled") statusLoja = "cancelado";
      else statusLoja = "aguardando_pagamento";

      const db = await getDb();
      const existing = await db.execute({
        sql: "SELECT mp_payment_id, status, customer_email FROM orders WHERE id = ?",
        args: [orderId] as InArgs,
      });
      const row = existing.rows[0] as unknown as Record<string, unknown> | undefined;
      if (!row) {
        return NextResponse.json({ ok: true });
      }

      // Idempotência forte: se o pagamento já foi processado para este pedido
      // (mp_payment_id preenchido e igual), ignora avisos duplicados/atrasados.
      const prevPaymentId = String(row.mp_payment_id ?? "");
      if (prevPaymentId && prevPaymentId === dataIdStr) {
        await logSecurityEvent({
          eventType: "webhook_idempotent_skip",
          path: "/api/webhook",
          description: `Payment MP ${dataIdStr} já processado no pedido ${orderId}`,
          severity: "low",
          metadata: { mpPaymentId: dataIdStr, orderId },
        });
        return NextResponse.json({ ok: true });
      }

      // Idempotência: só mexe em pedido que ainda aguarda pagamento e cujo status vai mudar.
      // Assim um aviso repetido (ou atrasado) não derruba um pedido já enviado de volta para "confirmado".
      if (String(row.status ?? "") !== "aguardando_pagamento" || statusLoja === "aguardando_pagamento") {
        await logSecurityEvent({
          eventType: "webhook_idempotent_skip",
          path: "/api/webhook",
          description: `Payment MP ${dataIdStr} ignorado no pedido ${orderId} (status atual: ${String(row.status ?? "")})`,
          severity: "low",
          metadata: { mpPaymentId: dataIdStr, orderId },
        });
        return NextResponse.json({ ok: true });
      }

      await applyOrderStatus(orderId, statusLoja);

      // Grava o payment_id para idempotência futura.
      await db.execute({
        sql: "UPDATE orders SET mp_payment_id = ? WHERE id = ?",
        args: [dataIdStr, orderId] as InArgs,
      });

      await logSecurityEvent({
        eventType: "webhook_processed",
        path: "/api/webhook",
        description: `Pagamento MP processado: ${paymentId} -> pedido ${orderId} (${statusLoja})`,
        severity: "low",
        metadata: { mpPaymentId: paymentId ?? "", orderId, status: statusLoja },
      });

      // Envia email de confirmação se houver email do cliente
      const customerEmail = String(row?.customer_email ?? "");
      if (customerEmail && statusLoja === "pagamento_confirmado") {
        const totalCents = Number(row.total_cents ?? 0);
        await sendOrderConfirmedEmail({
          to: customerEmail,
          orderId,
          totalCents,
          channel: String(row.channel ?? "mercadopago"),
        });
      }

      return NextResponse.json({ ok: true });
    } catch (err) {
      console.error("Erro ao processar webhook MP:", err);
      // Erro interno: retorna 500 para o Mercado Pago tentar novamente
      return NextResponse.json({ error: "Erro interno do servidor." }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}
