"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { whatsappUrl } from "@/lib/whatsapp";

export function WhatsAppOrderButton({ label = "Pedir pelo WhatsApp", className = "" }: { label?: string; className?: string }) {
  const { items, clear } = useCart();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    setLoading(true);
    setError(null);
    const popup = window.open("", "_blank");
    try {
      const res = await fetch("/api/pedido-whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.orderId) throw new Error(data.error || "Não foi possível registrar o pedido");

      const url = whatsappUrl(data.message);
      clear();
      if (popup) {
        popup.location.href = url;
        router.push(`/confirmacao?pedido=${data.orderId}&canal=whatsapp`);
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
        className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-6 py-3 font-display text-sm font-bold text-[#04170c] shadow-[0_0_18px_rgba(67,160,71,0.6)] transition-transform hover:-translate-y-0.5 hover:brightness-110 disabled:opacity-60 ${className}`}
        style={{ backgroundColor: "#25D366" }}
      >
        {loading ? "Registrando o pedido..." : label}
      </button>
      {error && <p role="alert" className="alert">{error}</p>}
    </>
  );
}
