import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { calcularFrete } from "@/lib/frete";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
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

  const { searchParams } = new URL(req.url);
  const cep = searchParams.get("cep");
  const subtotal = searchParams.get("subtotal");

  if (!cep) {
    return NextResponse.json({ error: "CEP é obrigatório." }, { status: 400 });
  }

  const subtotalCents = subtotal ? Number(subtotal) : 0;
  if (!Number.isFinite(subtotalCents) || subtotalCents < 0) {
    return NextResponse.json({ error: "Subtotal inválido." }, { status: 400 });
  }

  const resultado = calcularFrete(cep, subtotalCents);
  if ("erro" in resultado) {
    return NextResponse.json({ error: resultado.erro }, { status: 400 });
  }

  return NextResponse.json({
    regiao: resultado.regiao,
    valor: resultado.valorCents / 100,
    prazoDias: resultado.prazoDias,
    gratis: resultado.gratis,
  });
}
