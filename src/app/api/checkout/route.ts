import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { calcularFrete } from "@/lib/frete";
import { applyOrderStatus, createOrder, resolveLines } from "@/lib/orders";
import { validateCoupon } from "@/lib/coupons";
import { cleanCustomer, formatAddress, normalizePhone, validateCustomer } from "@/lib/customer";
import { getMercadoPagoClient, Preference } from "@/lib/mercadopago";

export const dynamic = "force-dynamic";

function isSecureUrl(url: string): boolean {
  return url.startsWith("https://");
}

export async function POST(req: Request) {
  const rl = rateLimit(req.headers);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Muitas requisições. Tente novamente em 1 minuto.", banned: rl.banned },
      { status: 429 },
    );
  }

  let orderId: string | null = null;

  try {
    const body = await req.json().catch(() => null);
    const items = body?.items;
    const couponCode = body?.coupon;

    // Dados de entrega: o servidor confere de novo, mesmo que o navegador já tenha conferido.
    const customer = cleanCustomer(body?.customer);
    const customerErrors = validateCustomer(customer);
    if (Object.keys(customerErrors).length > 0) {
      return NextResponse.json({ error: "Confira os dados de entrega.", fields: customerErrors }, { status: 400 });
    }
    const cep = customer.cep.replace(/\D/g, "");

    const resolved = await resolveLines(items);
    if (!resolved.ok) {
      return NextResponse.json({ error: resolved.error }, { status: resolved.status });
    }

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

    // Sem NEXT_PUBLIC_BASE_URL (ou definida só depois do build) o Mercado Pago recusa as back_urls.
    // Usa o endereço do próprio site como plano B.
    const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || new URL(req.url).origin).replace(/\/$/, "");

    const isSecure = isSecureUrl(baseUrl);

    const preference = new Preference(getMercadoPagoClient());
    const itemsMp = resolved.lines.map((l) => ({
      id: l.productId,
      title: l.productName,
      quantity: l.quantity,
      unit_price: l.unitCents / 100,
      currency_id: "BRL",
    }));

    // Itens de desconto com preço negativo podem ser rejeitados pelo Mercado Pago.
    // Se houver cupom, ajustamos o total sem criar um item negativo.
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

    const preferenceData = {
      items: preferenceItems,
      external_reference: `smokeshop_${order.id}`,
      ...(isSecure
        ? {
            notification_url: `${baseUrl}/api/webhook`,
            back_urls: {
              success: `${baseUrl}/confirmacao?status=approved`,
              failure: `${baseUrl}/confirmacao?status=failure`,
              pending: `${baseUrl}/confirmacao?status=pending`,
            },
            auto_return: "approved",
          }
        : {
            back_urls: {
              success: `${baseUrl}/confirmacao?status=approved`,
              failure: `${baseUrl}/confirmacao?status=failure`,
              pending: `${baseUrl}/confirmacao?status=pending`,
            },
          }),
    };

    const result = await preference.create({ body: preferenceData });
    const init_point = result.init_point ?? result.sandbox_init_point;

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
      {
        error: "Não foi possível iniciar o pagamento.",
        details: errorMessage,
        status: errorStatus,
        causes: errorCause ? String(errorCause) : undefined,
      },
      { status: 500 },
    );
  }
}

function calcularFreteCep(cep: string, subtotalCents: number): number {
  const resultado = calcularFrete(cep, subtotalCents);
  if ("erro" in resultado) return 0;
  return resultado.valorCents;
}
