"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Enquanto o pagamento está pendente, pede ao servidor para renderizar a página de novo.
// Quando o webhook confirmar, a tela troca sozinha. Para depois de ~1 minuto.
export function PedidoStatusPoller({
  intervaloMs = 4000,
  maxTentativas = 15,
}: { intervaloMs?: number; maxTentativas?: number }) {
  const router = useRouter();

  useEffect(() => {
    let tentativas = 0;
    const timer = setInterval(() => {
      tentativas += 1;
      router.refresh();
      if (tentativas >= maxTentativas) clearInterval(timer);
    }, intervaloMs);
    return () => clearInterval(timer);
  }, [router, intervaloMs, maxTentativas]);

  return null;
}
