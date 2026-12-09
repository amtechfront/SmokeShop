import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { rateLimit as rateLimitPedido } from "@/lib/rate-limit-checkout";
import { createOrder, orderMessage, resolveLines } from "@/lib/orders";
import { validateCoupon } from "@/lib/coupons";
import { MAX_QTY_PER_ITEM } from "@/lib/checkout-limits";

// Registra o pedido antes de abrir o WhatsApp, para ele aparecer no painel.
export async function POST(req: Request) {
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

  // Rate limit dedicado para criação de pedido (5 req/min por IP)
  let rlPedido;
  try {
    rlPedido = await rateLimitPedido(req.headers);
  } catch {
    rlPedido = { ok: true, remaining: 0, resetAt: 0, ip: "unknown", banned: false };
  }
  if (!rlPedido.ok) {
    return NextResponse.json(
      { error: "Muitas tentativas de pedido. Tente novamente em 1 minuto.", banned: rlPedido.banned },
      { status: 429 },
    );
  }

  try {
    const body = await req.json().catch(() => null);
    const items = body?.items;

    // Validar estrutura de items antes de processar
    if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
      return NextResponse.json({ error: "Itens inválidos." }, { status: 400 });
    }

    // Limite máximo de unidades por item
    for (const item of items) {
      const qty = Number(item?.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY_PER_ITEM) {
        return NextResponse.json(
          { error: `Quantidade máxima de ${MAX_QTY_PER_ITEM} unidades por item.` },
          { status: 400 },
        );
      }
    }

    const resolved = await resolveLines(items);
    if (!resolved.ok) return NextResponse.json({ error: resolved.error }, { status: resolved.status });

    // Validar cupom no servidor
    let couponCode: string | undefined;
    let couponDiscountCents = 0;
    if (body?.coupon) {
      const validation = await validateCoupon(body.coupon, resolved.totalCents);
      if (validation.valid) {
        couponCode = body.coupon;
        couponDiscountCents = validation.discountCents ?? 0;
      }
    }

    const order = await createOrder({
      lines: resolved.lines,
      totalCents: resolved.totalCents - couponDiscountCents,
      couponCode,
      couponDiscountCents,
    });
    return NextResponse.json({
      orderId: order.id,
      message: orderMessage(order.id, resolved.lines, resolved.totalCents),
      discountCents: couponDiscountCents,
      couponApplied: !!couponCode,
    });
  } catch (err) {
    console.error("Erro ao registrar pedido:", err);
    return NextResponse.json({ error: "Não foi possível registrar o pedido" }, { status: 500 });
  }
}
