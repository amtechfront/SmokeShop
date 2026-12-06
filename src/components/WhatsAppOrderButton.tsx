"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { whatsappUrl } from "@/lib/whatsapp";

/** Registra o pedido no sistema e só então abre o WhatsApp com a mensagem pronta. */
export function WhatsAppOrderButton({ label = "Pedir pelo WhatsApp", className = "" }: { label?: string; className?: string }) {
  const { items, clear } = useCart();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    setLoading(true);
    setError(null);
    // Abre a janela já no clique, para o navegador não bloquear. Depois mandamos ela para o WhatsApp.
    const popup = window.open("", "_blank");
    try {
      const res = await fetch("/api/pedido-whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.orderId) throw new Error(data.error || "Não foi possível registrar o pedido");

      const url = whatsappUrl(data.message);
      clear();
      if (popup) {
        popup.location.href = url;
        router.push(`/confirmacao?pedido=${data.orderId}`);
      } else {
        window.location.href = url;
      }
    } catch (e) {
      popup?.close();
      setError(e instanceof Error ? e.message : "Não foi possível registrar o pedido. Tente novamente.");
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        aria-busy={loading}
        className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-6 py-3 font-display text-sm font-bold text-ink border-2 border-ink shadow-[3px_3px_0_#17110b] transition-transform hover:-translate-y-0.5 hover:brightness-110 disabled:opacity-60 ${className}`}
        style={{ backgroundColor: "#25D366" }}
      >
        {loading ? "Registrando o pedido..." : label}
      </button>
      {error && <p role="alert" className="alert">{error}</p>}
    </>
  );
}
