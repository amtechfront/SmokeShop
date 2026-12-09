import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { resolveLines } from "@/lib/orders";
import { validateCoupon } from "@/lib/coupons";

export const dynamic = "force-dynamic";

// Só confere o cupom e devolve o desconto. Não cria pedido nem abre pagamento.
export async function POST(req: Request) {
  let rl;
  try {
    rl = await rateLimit(req.headers);
  } catch {
    rl = { ok: true, remaining: 0, resetAt: 0, ip: "unknown", banned: false };
  }
  if (!rl.ok) {
    return NextResponse.json({ error: "Muitas requisições. Tente novamente em 1 minuto.", banned: rl.banned }, { status: 429 });
  }

  try {
    const body = await req.json().catch(() => null);
    const code = typeof body?.coupon === "string" ? body.coupon.trim().toUpperCase().slice(0, 40) : "";
    if (!code) return NextResponse.json({ error: "Informe o cupom." }, { status: 400 });

    // Validar estrutura de items antes de processar
    const items = body?.items;
    if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
      return NextResponse.json({ error: "Itens inválidos." }, { status: 400 });
    }

    const resolved = await resolveLines(items);
    if (!resolved.ok) return NextResponse.json({ error: resolved.error }, { status: resolved.status });

    const validation = await validateCoupon(code, resolved.totalCents);
    if (!validation.valid) {
      return NextResponse.json({ couponApplied: false, error: validation.error ?? "Cupom inválido" }, { status: 400 });
    }
    return NextResponse.json({ couponApplied: true, discountCents: validation.discountCents ?? 0 });
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    console.error("Erro ao validar cupom:", errorMessage);
    return NextResponse.json(
      { error: "Não foi possível validar o cupom.", details: errorMessage },
      { status: 500 },
    );
  }
}
