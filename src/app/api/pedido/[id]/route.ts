import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { buscarPedidoPublico } from "@/lib/pedido-publico";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let rl;
  try {
    rl = rateLimit(req.headers);
  } catch {
    rl = { ok: true, remaining: 0, resetAt: 0, ip: "unknown", banned: false };
  }
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Muitas requisições. Tente novamente em 1 minuto.", banned: rl.banned },
      { status: 429 },
    );
  }

  const { id } = await params;

  try {
    const pedido = await buscarPedidoPublico(id);
  } catch (err) {
    console.error("Erro ao buscar pedido:", err);
    return NextResponse.json(
      { error: "Não foi possível buscar o pedido." },
      { status: 500 },
    );
  }
}
