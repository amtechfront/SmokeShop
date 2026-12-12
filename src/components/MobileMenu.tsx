"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

const MENU_ITEMS = [
  { href: "/", label: "Início" },
  { href: "/produtos", label: "Produtos" },
  { href: "/monte-seu-kit", label: "Monte seu kit" },
  { href: "/#como-funciona", label: "Como funciona" },
];

export interface MobileMenuProps {
  ageGateEnabled?: boolean;
  headerAlert?: string | null;
  isLoggedIn?: boolean;
  clienteName?: string;
}

export function MobileMenu({
  ageGateEnabled = true,
  headerAlert = null,
  isLoggedIn = false,
  clienteName = "",
}: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const toggle = () => setIsOpen((prev) => !prev);
  const close = () => setIsOpen(false);

  return (
    <>
      {/* Botão hambúrguer */}
      <button
        type="button"
        className="flex items-center justify-center p-2 rounded-lg bg-ink text-paper border-b-0 sm:hidden"
        onClick={toggle}
        aria-label="Abrir menu"
        aria-expanded={isOpen}
      >
        <span className="relative inline-flex w-6 h-5">
          {isOpen ? (
            <>
              <span className="absolute inset-0 w-full bg-ink transition-all duration-300 transform rotate-45"></span>
              <span className="absolute inset-0 w-full bg-ink opacity-0 transition-all duration-300"></span>
              <span className="absolute inset-0 w-full bg-ink transition-all duration-300 transform -rotate-45"></span>
            </>
          ) : (
            <>
              <span className="bg-ink h-[2px] w-full rounded-sm transition-all duration-300 transform -translate-y-1"></span>
              <span className="bg-ink h-[2px] w-full rounded-sm transition-all duration-300"></span>
              <span className="bg-ink h-[2px] w-full rounded-sm transition-all duration-300 transform translate-y-1"></span>
            </>
          )}
        </span>
        <span className="sr-only">{isOpen ? "Fechar menu" : "Abrir menu"}</span>
      </button>

      {/* Menu móvel */}
      <div
        className={`fixed inset-0 z-50 flex flex-col bg-ink text-paper transform transition-transform duration-300 ease-in-out sm:hidden overflow-y-auto h-[100dvh] ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
        style={{
          paddingTop: `env(safe-area-inset-top)`,
          paddingBottom: `env(safe-area-inset-bottom)`,
        }}
      >
        {/* Cabeçalho do menu com botão fechar */}
        <div className="flex items-center justify-between p-6 border-b border-b-ink/20">
          <div className="flex items-center gap-2">
            <span className="font-display text-2xl font-bold">S</span>
            <span className="font-display text-xl font-bold text-sun">S</span>
          </div>
          <button
            type="button"
            className="flex items-center justify-center p-2 rounded-lg hover:bg-paper hover:text-ink"
            onClick={close}
            aria-label="Fechar menu"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Links de navegação */}
        <nav className="flex-1 flex flex-col items-center justify-center gap-6 py-6">
          {MENU_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={close}
              className={`flex items-center gap-3 px-4 py-3 text-xl font-bold rounded-lg transition-colors ${
                pathname === item.href
                  ? "text-sun bg-paper/20"
                  : "text-paper hover:text-sun"
              }`}
            >
              {item.label}
            </Link>
          ))}
          {isLoggedIn ? (
            <>
              <Link
                href="/cliente"
                onClick={close}
                className={`flex items-center gap-3 px-4 py-3 text-xl font-bold rounded-lg transition-colors ${pathname === "/cliente" ? "text-sun bg-paper/20" : "text-paper hover:text-sun"}`}
              >
                <span aria-hidden="true">👤</span> Minha conta
              </Link>
              <Link
                href="/cliente/pedidos"
                onClick={close}
                className={`flex items-center gap-3 px-4 py-3 text-xl font-bold rounded-lg transition-colors ${pathname === "/cliente/pedidos" ? "text-sun bg-paper/20" : "text-paper hover:text-sun"}`}
              >
                <span aria-hidden="true">📦</span> Meus pedidos
              </Link>
            </>
          ) : (
            <Link
              href="/cliente/login"
              onClick={close}
              className="flex items-center gap-3 px-4 py-3 text-xl font-bold rounded-lg transition-colors bg-sun text-ink"
            >
              <span aria-hidden="true">🔐</span> Entrar / Criar conta
            </Link>
          )}
        </nav>

        {/* Botão carrinho e cupom */}
        <div className="flex gap-4 p-6 border-t border-b-ink/20">
          <Link
            href="/carrinho"
            className="flex-1 flex items-center justify-center gap-2 py-3 text-xl font-bold bg-sun border-b-3 border-ink rounded-lg hover:bg-paper hover:text-ink transition-colors"
          >
            Sacola
          </Link>
          <button
            type="button"
            className="flex-1 flex items-center justify-center gap-2 py-3 text-xl font-bold bg-paper border-b-3 border-ink rounded-lg hover:bg-sun hover:text-ink transition-colors"
            onClick={() => {
              document.dispatchEvent(new CustomEvent("open-coupon"));
              close();
            }}
          >
            🏷️
          </button>
        </div>

        {headerAlert && (
          <div className="p-6 text-center text-xs text-muted">
            <span className="text-leaf">⚠</span> {headerAlert}
          </div>
        )}
      </div>
    </>
  );
}
