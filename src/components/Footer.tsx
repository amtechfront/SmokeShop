"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND } from "@/lib/brand";

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="mt-20 bg-ink text-paper">
      <div className="hazard h-3 border-b-[3px] border-paper/20" aria-hidden="true" />
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5 px-6 py-8">
        <div className="flex items-center gap-4">
          <span aria-hidden="true" className="sticker size-14 text-lg">+18</span>
          <span className="font-display text-2xl">
            {BRAND.name}<span className="text-sun">{BRAND.suffix}</span>
          </span>
        </div>
        <nav aria-label="Rodapé" className="flex flex-wrap gap-x-6 gap-y-1 font-bold">
          <Link href="/produtos" className="hover:text-sun">Produtos</Link>
          <Link href="/monte-seu-kit" className="hover:text-sun">Monte seu kit</Link>
          <Link href="/#como-funciona" className="hover:text-sun">Como funciona</Link>
          <Link href="/carrinho" className="hover:text-sun">Sacola</Link>
        </nav>
        <p className="w-full border-t-2 border-dashed border-paper/30 pt-4 text-paper/80">Venda proibida para menores de 18 anos. © 2026 {BRAND.name}{BRAND.suffix}.</p>
        <p className="w-full pt-2 text-paper/70 text-sm">Desenvolvido por AmTech - contato amtech@contato.com.br</p>
      </div>
    </footer>
  );
}
