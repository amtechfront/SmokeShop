"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/components/CartProvider";
import { BRAND } from "@/lib/brand";
import { MobileMenu } from "@/components/MobileMenu";

export function Header() {
  const { count } = useCart();
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [clienteName, setClienteName] = useState("");
  if (pathname.startsWith("/admin")) return null;

  useEffect(() => {
    checkLogin();
  }, []);

  async function checkLogin() {
    try {
      const res = await fetch("/api/cliente/sessao");
      const data = await res.json();
      setIsLoggedIn(data.loggedIn || false);
      if (data.loggedIn && data.cliente?.name) {
        setClienteName(data.cliente.name);
      }
    } catch (e) {
      console.error("Erro ao verificar sessão:", e);
    }
  }

  async function fazerLogout() {
    await fetch("/api/cliente/logout", { method: "POST" });
    setIsLoggedIn(false);
    setClienteName("");
    window.location.href = "/cliente/login";
  }

  return (
    <header className="sticky top-0 z-40 bg-ink text-paper">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-6">
        <Link href="/" className="font-display text-3xl leading-none">
          {BRAND.name}<span className="text-sun">{BRAND.suffix}</span>
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-1 sm:gap-3 hidden sm:flex">
          <Link href="/" className="hidden min-h-11 items-center rounded px-3 text-lg font-bold transition-colors hover:text-sun sm:inline-flex">Início</Link>
          <Link href="/produtos" className="hidden min-h-11 items-center rounded px-3 text-lg font-bold transition-colors hover:text-sun sm:inline-flex">Produtos</Link>
          <Link href="/monte-seu-kit" className="hidden min-h-11 items-center rounded px-3 text-lg font-bold transition-colors hover:text-sun sm:inline-flex">Monte seu kit</Link>
          <Link href="/#como-funciona" className="hidden min-h-11 items-center rounded px-3 text-lg font-bold transition-colors hover:text-sun sm:inline-flex">Como funciona</Link>
          <Link href="/carrinho" className="btn-primary !min-h-11 !px-4 !py-2 !shadow-[3px_3px_0_#2f9e4f]">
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
          <button
            type="button"
            onClick={() => {
              if (isLoggedIn) {
                fazerLogout();
              } else {
                window.location.href = "/cliente/login";
              }
            }}
            className="flex items-center gap-2 min-h-11 rounded px-3 py-2 text-lg font-bold border-2 border-ink bg-sun hover:bg-[#ffd23f] transition-colors"
          >
            {isLoggedIn ? (
              <>
                <span>👤 {clienteName}</span>
                <span className="text-xs">Sair</span>
              </>
            ) : (
              <>
                <span>👤</span>
                <span className="text-xs">Entrar</span>
              </>
            )}
          </button>
        </nav>
        <MobileMenu />
      </div>
      {/* Aviso de maioridade (tabacaria) */}
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-5 py-1 sm:px-6 text-xs text-center sm:text-left">
        <span aria-hidden="true" className="text-leaf">⚠</span>
        <span className="font-bold">Somente maiores de 18 anos.</span>
        <span className="text-muted">Venda de produtos de tabacaria proibida para menores.</span>
      </div>
      <div className="stripe" />
    </header>
  );
}
