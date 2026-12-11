import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getPaymentMode } from "@/lib/payment-mode";

/**
 * No modo whatsapp, as rotas de pagamento do Mercado Pago (/api/checkout e
 * /api/webhook) devolvem 404. Não editamos webhook/route.ts nem mercadopago.ts:
 * o bloqueio é feito aqui, no middleware.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === "/api/checkout" || pathname === "/api/webhook") {
    if (getPaymentMode() === "whatsapp") {
      return NextResponse.json({ error: "Não encontrado." }, { status: 404 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/checkout", "/api/webhook"],
};
