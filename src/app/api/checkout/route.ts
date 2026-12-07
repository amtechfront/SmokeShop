import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { rateLimit } from "@/lib/rate-limit";
import { calcularFrete } from "@/lib/frete";
import { resolveLines } from "@/lib/orders";
import { validateCoupon } from "@/lib/coupons";
import { getMercadoPagoClient, Preference } from "@/lib/mercadopago";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const rl = rateLimit(req.headers);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Muitas requisições. Tente novamente em 1 minuto.", banned: rl.banned },
      { status: 429 },
    );
  }

  try {
    const body = await req.json().catch(() => null);
    const items = body?.items;
    const cep = body?.cep;
    const couponCode = body?.coupon;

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
    const client = getMercadoPagoClient();
    const preference = new Preference(client);
    const itemsMp = resolved.lines.map((l) => ({
      id: l.productId,
      title: l.productName,
      quantity: l.quantity,
      unit_price: l.unitCents / 100,
      currency_id: "BRL",
    }));

    const freteCents = cep ? calcularFreteCep(cep, subtotalComDesconto) : 0;

    const preferenceData = {
      items: [
        ...itemsMp,
        ...(discountCents > 0
          ? [
              {
                id: "desconto",
                title: `Desconto cupom ${couponCode?.toUpperCase() ?? ""}`,
                quantity: 1,
                unit_price: -(discountCents / 100),
                currency_id: "BRL",
              },
            ]
          : []),
        ...(freteCents > 0
          ? [
              {
                id: "frete",
                title: "Frete",
                quantity: 1,
                unit_price: freteCents / 100,
                currency_id: "BRL",
              },
            ]
          : []),
      ],
      external_reference: `smokeshop_${randomBytes(6).toString("hex")}`,
      notification_url: `${process.env.NEXT_PUBLIC_BASE_URL ?? ""}/api/webhook`,
      back_urls: {
        success: `${process.env.NEXT_PUBLIC_BASE_URL ?? ""}/confirmacao?status=approved`,
        failure: `${process.env.NEXT_PUBLIC_BASE_URL ?? ""}/confirmacao?status=failure`,
        pending: `${process.env.NEXT_PUBLIC_BASE_URL ?? ""}/confirmacao?status=pending`,
      },
      auto_return: "approved",
    };

    const result = await preference.create({ body: preferenceData });
    const init_point = result.init_point ?? result.sandbox_init_point;

    if (!init_point) {
      return NextResponse.json({ error: "Não foi criar preferência de pagamento." }, { status: 500 });
    }

    return NextResponse.json({
      init_point,
      totalCents: subtotalComDesconto + freteCents,
      discountCents,
      couponApplied,
    });
  } catch (err) {
    console.error("Erro ao criar checkout Mercado Pago:", err);
    return NextResponse.json({ error: "Não foi possível iniciar o pagamento." }, { status: 500 });
  }
}

function calcularFreteCep(cep: string, subtotalCents: number): number {
  const resultado = calcularFrete(cep, subtotalCents);
  if ("erro" in resultado) return 0;
  return resultado.valorCents;
}
