"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND } from "@/lib/brand";

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="mt-20 bg-ink text-paper">
      <div className="stripe" />
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8">
        <span className="font-display text-2xl">
          {BRAND.name}<span className="text-sun">{BRAND.suffix}</span>
        </span>
        <p className="w-full text-paper/70 sm:w-auto text-sm italic mt-2">
          Seda na mão, atitude na veia.
        </p>
        <nav aria-label="Rodapé" className="flex flex-wrap gap-x-6 gap-y-1 font-medium">
          <Link href="/#produtos" className="hover:text-sun">Produtos</Link>
          <Link href="/#como-funciona" className="hover:text-sun">Como funciona</Link>
          <Link href="/carrinho" className="hover:text-sun">Sacola</Link>
        </nav>
        <p className="w-full text-paper/80 sm:w-auto">Venda proibida para menores de 18 anos. © 2026 {BRAND.name}{BRAND.suffix}.</p>
      </div>
    </footer>
  );
}
