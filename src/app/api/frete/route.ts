import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { calcularFrete } from "@/lib/frete";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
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

  const { searchParams } = new URL(req.url);
  const cep = searchParams.get("cep");

  if (!cep) {
    return NextResponse.json({ error: "CEP é obrigatório." }, { status: 400 });
  }

  // CEP deve conter apenas 8 dígitos numéricos
  const cepLimpo = cep.replace(/\D/g, "");
  if (cepLimpo.length !== 8 || !/^\d{8}$/.test(cepLimpo)) {
    return NextResponse.json({ error: "CEP inválido. Use apenas 8 dígitos numéricos." }, { status: 400 });
  }

  // O subtotal NÃO vem mais do cliente. O cálculo de frete é feito apenas pelo CEP.
  // O valor final do frete é confirmado no checkout (que usa os itens validados do servidor).
  const resultado = calcularFrete(cep, 0);
  if ("erro" in resultado) {
    return NextResponse.json({ error: resultado.erro }, { status: 400 });
  }

  return NextResponse.json({
    regiao: resultado.regiao,
    valor: resultado.valorCents / 100,
    prazoDias: resultado.prazoDias,
    gratis: resultado.gratis,
    // O frete final será recalculado no checkout com base nos itens reais do carrinho
    aviso: "Valor de frete estimado. O valor final será confirmado no checkout.",
  });
}
