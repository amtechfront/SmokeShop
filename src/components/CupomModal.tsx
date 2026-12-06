"use client";

import { useEffect, useState } from "react";
import { getPublicCouponConfig } from "@/lib/site-actions";

function CupomModal() {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Só mostra automaticamente na página /produtos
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

  // Abre o modal quando o usuário clica no ícone de ticket no header (qualquer página)
  useEffect(() => {
    function onOpenCoupon() {
      setOpen(true);
    }
    document.addEventListener("open-coupon", onOpenCoupon);
    return () => document.removeEventListener("open-coupon", onOpenCoupon);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90" role="dialog" aria-modal="true" aria-labelledby="cupom-modal-titulo">
      <div className="card p-6 sm:p-8 w-full max-w-md text-center">
        <div className="mb-4">
          <span className="inline-block px-3 py-1 rounded border-2 border-ink bg-sun text-ink text-lg tracking-widest uppercase">
            Cupom de desconto
          </span>
        </div>
        <h2 id="cupom-modal-titulo" className="text-2xl text-ink mb-2">
          Economize <span className="accent-text">agora</span>
        </h2>
        <p className="text-xl text-ink mb-4">
          {discount}% OFF
          <span className="text-muted">acima de R$ 100,00</span>
        </p>
        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="text-2xl text-ink bg-sun/20 px-3 py-2 rounded border border-ink/30">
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
        <p className="mt-4 text-xs text-muted">
          Use no carrinho ou no checkout antes de finalizar a compra.
        </p>
      </div>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="absolute top-4 right-4 h-11 min-w-[44px] text-muted hover:text-ink"
        aria-label="Fechar modal"
      >
        ✕
      </button>
    </div>
  );
}

export { CupomModal };
export default CupomModal;
