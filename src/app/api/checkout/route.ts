import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { rateLimit as rateLimitCheckout } from "@/lib/rate-limit-checkout";
import { calcularFrete } from "@/lib/frete";
import { applyOrderStatus, createOrder, resolveLines } from "@/lib/orders";
import { validateCoupon } from "@/lib/coupons";
import { cleanCustomer, formatAddress, normalizePhone, validateCustomer } from "@/lib/customer";
import { getMercadoPagoClient, Preference } from "@/lib/mercadopago";
import { MAX_QTY_PER_ITEM } from "@/lib/checkout-limits";

export const dynamic = "force-dynamic";

function isSecureUrl(url: string): boolean {
  return url.startsWith("https://");
}

interface PreferenceItem {
  id: string;
  title: string;
  quantity: number;
  unit_price: number;
  currency_id: string;
}

interface PreferenceBackUrls {
  success: string;
  failure: string;
  pending: string;
}

interface PreferenceData {
  items: PreferenceItem[];
  external_reference: string;
  notification_url?: string;
  back_urls?: PreferenceBackUrls;
  auto_return?: string;
}

export async function POST(req: Request) {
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

  let orderId: string | null = null;

  try {
    const body = await req.json().catch(() => null);
    const items = body?.items;
    const couponCode = body?.coupon;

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

    console.error("[CHECKOUT] etapa 1: dados recebidos", { itemsCount: items?.length ?? 0 });

    // Dados de entrega: o servidor confere de novo, mesmo que o navegador já tenha conferido.
    const customer = cleanCustomer(body?.customer);
    const customerErrors = validateCustomer(customer);
    if (Object.keys(customerErrors).length > 0) {
      return NextResponse.json({ error: "Confira os dados de entrega.", fields: customerErrors }, { status: 400 });
    }
    const cep = customer.cep.replace(/\D/g, "");

    console.error("[CHECKOUT] etapa 2: cliente validado", { cep });

    const resolved = await resolveLines(items);
    if (!resolved.ok) {
      return NextResponse.json({ error: resolved.error }, { status: resolved.status });
    }

    console.error("[CHECKOUT] etapa 3: linhas resolvidas", { linesCount: resolved.lines.length });

    // Validar cupom 100% no servidor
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

    console.error("[CHECKOUT] etapa 4: preço calculado");

    // Registra o pedido ANTES de abrir o Mercado Pago. É esse id que o webhook usa depois para
    // confirmar o pagamento e baixar o estoque. Sem isso o pagamento aprovava, mas a loja não via nada.
    const order = await createOrder({
      lines: resolved.lines,
      totalCents: subtotalComDesconto + freteCents,
      channel: "mercadopago",
      customerName: customer.nome,
      customerPhone: normalizePhone(customer.whatsapp),
      customerEmail: customer.email,
      shippingAddress: formatAddress(customer),
      couponCode: couponApplied ? String(couponCode).toUpperCase() : undefined,
      couponDiscountCents: discountCents,
    });
    orderId = order.id;

    console.error("[CHECKOUT] etapa 5: pedido criado", { orderId });

    // Sem NEXT_PUBLIC_BASE_URL (ou definida só depois do build) o Mercado Pago recusa as back_urls.
    // Usa o endereço do próprio site como plano B.
    const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || new URL(req.url).origin).replace(/\/$/, "");

    const isSecure = isSecureUrl(baseUrl);

    console.error("[CHECKOUT] etapa 6: inicializando cliente MP", { baseUrl, isSecure });

    const preference = new Preference(getMercadoPagoClient());
    const itemsMp = resolved.lines.map((l) => ({
      id: l.productId,
      title: l.productName,
      quantity: l.quantity,
      unit_price: l.unitCents / 100,
      currency_id: "BRL",
    }));

    const preferenceItems = [...itemsMp];
    if (freteCents > 0) {
      preferenceItems.push({
        id: "frete",
        title: "Frete",
        quantity: 1,
        unit_price: freteCents / 100,
        currency_id: "BRL",
      });
    }

    const backUrls = {
      success: `${baseUrl}/confirmacao?pedido=${order.id}&status=approved`,
      failure: `${baseUrl}/confirmacao?pedido=${order.id}&status=failure`,
      pending: `${baseUrl}/confirmacao?pedido=${order.id}&status=pending`,
    };

    const preferenceData: PreferenceData = {
      items: preferenceItems,
      external_reference: `smokeshop_${order.id}`,
    };
    if (isSecure) {
      preferenceData.notification_url = `${baseUrl}/api/webhook`;
      preferenceData.back_urls = backUrls;
      preferenceData.auto_return = "approved";
    } else {
      preferenceData.back_urls = backUrls;
    }

    console.error("[CHECKOUT] etapa 7: criando preferência MP", {
      itemsCount: preferenceItems.length,
      external_reference: preferenceData.external_reference,
      hasNotificationUrl: !!preferenceData.notification_url,
    });

    const result = await preference.create({ body: preferenceData });
    const init_point = result.init_point ?? result.sandbox_init_point;

    console.error("[CHECKOUT] etapa 8: preferência criada", { hasInitPoint: !!init_point });

    if (!init_point) {
      await applyOrderStatus(order.id, "cancelado");
      return NextResponse.json({ error: "Não foi possível criar a preferência de pagamento." }, { status: 500 });
    }

    return NextResponse.json({
      init_point,
      orderId: order.id,
      totalCents: subtotalComDesconto + freteCents,
      discountCents,
      couponApplied,
    });
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    const errorStatus = (err as { status?: number })?.status;
    const errorCause = (err as { cause?: unknown })?.cause ?? (err as { causes?: unknown })?.causes;
    console.error("Erro ao criar checkout Mercado Pago:", {
      message: errorMessage,
      status: errorStatus,
      cause: errorCause ? String(errorCause) : undefined,
    });
    // Se o pedido já foi criado mas o Mercado Pago falhou, não deixa pedido fantasma aguardando pagamento.
    if (orderId) await applyOrderStatus(orderId, "cancelado").catch(() => undefined);
    return NextResponse.json(
      { error: "Não foi possível iniciar o pagamento." },
      { status: 500 },
    );
  }
}

function calcularFreteCep(cep: string, subtotalCents: number): number {
  const resultado = calcularFrete(cep, subtotalCents);
  if ("erro" in resultado) return 0;
  return resultado.valorCents;
}
