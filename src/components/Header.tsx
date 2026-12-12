"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/components/CartProvider";
import { BRAND } from "@/lib/brand";
import { MobileMenu } from "@/components/MobileMenu";

export interface HeaderProps {
  brandName?: string;
  brandSuffix?: string;
  primaryColor?: string;
  headerAlert?: string | null;
}

export default function Header({
  brandName = BRAND.name,
  brandSuffix = BRAND.suffix,
  primaryColor = "#2f9e4f",
  headerAlert = null,
}: HeaderProps) {
  const { count } = useCart();
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [clienteName, setClienteName] = useState("");

  // Confere a sessão a cada troca de página. Sem isso, depois do login o menu
  // continuava mostrando "Entrar", porque o Header não é recriado na navegação.
  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    let cancelado = false;
    fetch("/api/cliente/sessao")
      .then((res) => res.json())
      .then((data) => {
        if (cancelado) return;
        setIsLoggedIn(Boolean(data.loggedIn));
        setClienteName(data.loggedIn && data.cliente?.name ? String(data.cliente.name) : "");
      })
      .catch((e) => console.error("Erro ao verificar sessão:", e));
    return () => {
      cancelado = true;
    };
  }, [pathname]);

  if (pathname.startsWith("/admin")) return null;

  const primeiroNome = clienteName.trim().split(/\s+/)[0];
  const showHeaderAlert = Boolean(headerAlert && headerAlert.trim());

  return (
    <header className="sticky top-0 z-40 bg-ink text-paper" style={{ paddingTop: `env(safe-area-inset-top)` }}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-6">
        <Link href="/" className="font-display text-3xl leading-none">
          {brandName}<span className="text-sun">{brandSuffix}</span>
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-1 sm:gap-3 hidden sm:flex">
          <Link href="/" className="hidden min-h-11 items-center rounded px-3 text-lg font-bold transition-colors hover:text-sun sm:inline-flex">Início</Link>
          <Link href="/produtos" className="hidden min-h-11 items-center rounded px-3 text-lg font-bold transition-colors hover:text-sun sm:inline-flex">Produtos</Link>
          <Link href="/monte-seu-kit" className="hidden min-h-11 items-center rounded px-3 text-lg font-bold transition-colors hover:text-sun sm:inline-flex">Monte seu kit</Link>
          <Link href="/#como-funciona" className="hidden min-h-11 items-center rounded px-3 text-lg font-bold transition-colors hover:text-sun sm:inline-flex">Como funciona</Link>
          <Link href="/carrinho" className={`btn-primary !min-h-11 !px-4 !py-2 !shadow-[3px_3px_0_${primaryColor}]`}>
            Sacola
            <span aria-live="polite" className="rounded-full bg-ink px-2 text-sm text-paper">
              {count}
              <span className="sr-only"> {count === 1 ? "item" : "itens"}</span>
            </span>
          </Link>
          <button type="button" className="min-h-11 rounded px-3 py-2 text-lg text-sun hover:text-paper" onClick={() => { document.dispatchEvent(new CustomEvent("open-coupon")); }}>
            🏷️
          </button>
          {/* Usuário logado ou login */}
          <Link
            href={isLoggedIn ? "/cliente" : "/cliente/login"}
            className="flex items-center gap-2 min-h-11 rounded px-3 py-2 text-lg font-bold border-2 border-ink bg-sun hover:bg-[#ffd23f] transition-colors"
          >
            <span aria-hidden="true">👤</span>
            <span className="text-xs">{isLoggedIn ? (primeiroNome || "Minha conta") : "Entrar"}</span>
          </Link>
        </nav>
        {/* Celular: sacola e conta sempre à vista, com o menu ao lado */}
        <div className="flex items-center gap-2 sm:hidden">
          <Link
            href="/carrinho"
            aria-label={`Sacola, ${count} ${count === 1 ? "item" : "itens"}`}
            className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border-2 border-paper/40 text-xl"
          >
            <span aria-hidden="true">🛍️</span>
            {count > 0 && (
              <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-sun px-1 text-xs font-bold text-ink">
                {count}
              </span>
            )}
          </Link>
          <Link
            href={isLoggedIn ? "/cliente" : "/cliente/login"}
            aria-label={isLoggedIn ? "Minha conta" : "Entrar"}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border-2 border-ink bg-sun text-xl text-ink"
          >
            <span aria-hidden="true">👤</span>
          </Link>
          <MobileMenu isLoggedIn={isLoggedIn} clienteName={clienteName} brandName={brandName} brandSuffix={brandSuffix} />
        </div>
      </div>
      {showHeaderAlert && (
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-5 py-1 sm:px-6 text-xs text-center sm:text-left">
          <span aria-hidden="true" className="text-leaf">⚠</span>
          <span className="font-bold">{headerAlert}</span>
        </div>
      )}
      <div className="stripe" />
    </header>
  );
}
