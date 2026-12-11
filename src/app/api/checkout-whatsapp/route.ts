import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { rateLimit as rateLimitCheckout } from "@/lib/rate-limit-checkout";
import { calcularFrete } from "@/lib/frete";
import { createOrder, resolveLines } from "@/lib/orders";
import { validateCoupon } from "@/lib/coupons";
import { cleanCustomer, formatAddress, normalizePhone, validateCustomer } from "@/lib/customer";
import { MAX_QTY_PER_ITEM } from "@/lib/checkout-limits";
import { getPaymentMode, isWhatsappMode } from "@/lib/payment-mode";
import { getStoreConfig } from "@/lib/store-config";
import { verificarLimitePedidosPendentes } from "@/lib/pedido-limite";

export const dynamic = "force-dynamic";

interface WhatsAppOrderInput {
  items: Array<{ productId: string; quantity: number }>;
  customer: {
    nome: string;
    whatsapp: string;
    email: string;
    cep: string;
    rua: string;
    numero: string;
    complemento: string;
    bairro: string;
    cidade: string;
    uf: string;
  };
  coupon?: string;
}

function formatWhatsAppMessage({
  orderId,
  customer,
  lines,
  subtotalCents,
  freteCents,
  totalCents,
  couponCode,
  couponDiscountCents,
}: {
  orderId: string;
  customer: WhatsAppOrderInput["customer"];
  lines: Array<{
    productId: string;
    productName: string;
    unit: string;
    quantity: number;
    unitCents: number;
  }>;
  subtotalCents: number;
  freteCents: number;
  totalCents: number;
  couponCode?: string;
  couponDiscountCents: number;
}): string {
  const brl = (cents: number) => (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
  const items = lines.map(
    (l) => `- ${l.quantity}x ${l.productName} (${l.unit}) = ${brl(l.unitCents * l.quantity)}`,
  ).join("\n");
  let msg = `Olá! Fiz o pedido #${orderId} no site:\n${items}\n`;
  if (freteCents > 0) {
    msg += `Frete: ${brl(freteCents)}\n`;
  }
  if (couponCode && couponDiscountCents > 0) {
    msg += `Cupom ${couponCode}: -${brl(couponDiscountCents)}\n`;
  }
  msg += `Total: ${brl(totalCents)}\n`;
  msg += `Nome: ${customer.nome}\n`;
  msg += `Telefone: ${customer.whatsapp}\n`;
  msg += `E-mail: ${customer.email}\n`;
  msg += `Endereço: ${formatAddress(customer)}\n`;
  return msg;
}

export async function POST(req: Request) {
  // No modo mercadopago, esta rota não existe.
  if (!isWhatsappMode()) {
    return NextResponse.json({ error: "Não encontrado." }, { status: 404 });
  }

  // Rate limit geral (60 req/min)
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

  // Rate limit dedicado para checkout (5 req/min por IP)
  let rlCheckout;
  try {
    rlCheckout = await rateLimitCheckout(req.headers);
  } catch {
    rlCheckout = { ok: true, remaining: 0, resetAt: 0, ip: "unknown", banned: false };
  }
  if (!rlCheckout.ok) {
    return NextResponse.json(
      { error: "Muitas tentativas de checkout. Tente novamente em 1 minuto.", banned: rlCheckout.banned },
      { status: 429 },
    );
  }

  try {
    const body = (await req.json().catch(() => null)) as WhatsAppOrderInput | null;
    const items = body?.items;
    const couponCode = body?.coupon;

    if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
      return NextResponse.json({ error: "Itens inválidos." }, { status: 400 });
    }

    for (const item of items) {
      const qty = Number(item?.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY_PER_ITEM) {
        return NextResponse.json(
          { error: `Quantidade máxima de ${MAX_QTY_PER_ITEM} unidades por item.` },
          { status: 400 },
        );
      }
    }

    const customer = cleanCustomer(body?.customer);
    const customerErrors = validateCustomer(customer);
    if (Object.keys(customerErrors).length > 0) {
      return NextResponse.json(
        { error: "Confira os dados de entrega.", fields: customerErrors },
        { status: 400 },
      );
    }

    // Proteção contra spam: limita pedidos pendentes por IP e por e-mail.
    const limite = await verificarLimitePedidosPendentes(req.headers, customer.email);
    if (!limite.ok) {
      return NextResponse.json({ error: limite.erro }, { status: 429 });
    }

    const cep = customer.cep.replace(/\D/g, "");

    const resolved = await resolveLines(items);
    if (!resolved.ok) {
      return NextResponse.json({ error: resolved.error }, { status: resolved.status });
    }

    let discountCents = 0;
    let couponApplied = false;
    if (couponCode) {
      const validation = await validateCoupon(couponCode, resolved.totalCents);
      if (validation.valid) {
        discountCents = validation.discountCents ?? 0;
        couponApplied = true;
      }
    }

    const subtotalComDesconto = resolved.totalCents - discountCents;
    const freteCents = cep ? calcularFreteCep(cep, subtotalComDesconto) : 0;

    const order = await createOrder({
      lines: resolved.lines,
      totalCents: subtotalComDesconto + freteCents,
      channel: "whatsapp",
      customerName: customer.nome,
      customerPhone: normalizePhone(customer.whatsapp),
      customerEmail: customer.email,
      shippingAddress: formatAddress(customer),
      couponCode: couponApplied ? String(couponCode).toUpperCase() : undefined,
      couponDiscountCents: discountCents,
    });

    // Configura o número da loja para o WhatsApp (se houver).
    const config = await getStoreConfig();
    const whatsappNumber = config.whatsappNumber || "";
    const waUrl = whatsappNumber
      ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
          formatWhatsAppMessage({
            orderId: order.id,
            customer,
            lines: resolved.lines.map((l) => ({
              productId: l.productId,
              productName: l.productName,
              unit: l.unit,
              quantity: l.quantity,
              unitCents: l.unitCents,
            })),
            subtotalCents: resolved.totalCents,
            freteCents,
            totalCents: subtotalComDesconto + freteCents,
            couponCode: couponApplied ? String(couponCode).toUpperCase() : undefined,
            couponDiscountCents: discountCents,
          }),
        )}`
      : "";

    return NextResponse.json({
      orderId: order.id,
      waUrl,
      totalCents: subtotalComDesconto + freteCents,
      discountCents,
      couponApplied,
      whatsappNumber,
    });
  } catch (err) {
    console.error("Erro ao criar checkout WhatsApp:", err);
    return NextResponse.json(
      { error: "Não foi possível registrar o pedido." },
      { status: 500 },
    );
  }
}

function calcularFreteCep(cep: string, subtotalCents: number): number {
  const resultado = calcularFrete(cep, subtotalCents);
  if ("erro" in resultado) return 0;
  return resultado.valorCents;
}
