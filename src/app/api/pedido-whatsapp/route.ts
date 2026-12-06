import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { createOrder, orderMessage, resolveLines } from "@/lib/orders";

// Registra o pedido antes de abrir o WhatsApp, para ele aparecer no painel.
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
    const resolved = await resolveLines(body?.items);
    if (!resolved.ok) return NextResponse.json({ error: resolved.error }, { status: resolved.status });

    const order = await createOrder({ lines: resolved.lines, totalCents: resolved.totalCents });
    return NextResponse.json({
      orderId: order.id,
      message: orderMessage(order.id, resolved.lines, resolved.totalCents),
    });
  } catch (err) {
    console.error("Erro ao registrar pedido:", err);
    return NextResponse.json({ error: "Não foi possível registrar o pedido" }, { status: 500 });
  }
}
