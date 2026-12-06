"use client";

import { useEffect, useState } from "react";
import { getPublicCouponConfig } from "@/lib/site-actions";

export default function CupomModal() {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Só mostra na página /produtos
    if (typeof window === "undefined" || window.location.pathname !== "/produtos") return;
    // Só 1 vez por sessão
    if (sessionStorage.getItem("smokeshop_cupom_shown")) return;
    // Abre após 3 segundos
    const timer = setTimeout(() => {
      setOpen(true);
      sessionStorage.setItem("smokeshop_cupom_shown", "1");
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    async function load() {
      const config = await getPublicCouponConfig();
      setCode(config.code);
      setDiscount(config.discount);
    }
    load();
  }, []);

  async function copyCode() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Cupom de desconto">
      <div className="bg-paper border-4 border-ink rounded-xl p-6 sm:p-8 w-full max-w-md text-center shadow-2xl">
        <div className="mb-4">
          <span className="inline-block px-3 py-1 rounded border-2 border-terra bg-sun text-ink font-extrabold text-lg tracking-widest uppercase">
            Cupom de desconto
          </span>
        </div>
        <h2 className="text-2xl font-extrabold text-ink mb-2">Economize agora</h2>
        <p className="text-xl text-ink font-bold mb-4">
          {discount}% OFF
          <span className="text-terra-700">acima de R$ 100,00</span>
        </p>
        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="font-mono text-2xl font-bold text-ink bg-sun/50 px-3 py-2 rounded border border-ink/30">
            {code}
          </span>
          <button
            type="button"
            onClick={copyCode}
            className="btn-secondary min-w-[44px] h-12"
            aria-label="Copiar código"
          >
            {copied ? "✓ Copiado" : "Copiar"}
          </button>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="w-full btn-secondary"
        >
          Fechar
        </button>
        <p className="mt-4 text-xs text-ink-muted">
          Use no carrinho ou no checkout antes de finalizar a compra.
        </p>
      </div>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="absolute top-4 right-4 text-ink-muted hover:text-ink"
        aria-label="Fechar modal"
      >
        ✕
      </button>
    </div>
  );
}
