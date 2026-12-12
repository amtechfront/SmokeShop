"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface FooterProps {
  brandName?: string;
  brandSuffix?: string;
  footerText?: string;
  ageGateEnabled?: boolean;
}

export default function Footer({
  brandName = "Smoke",
  brandSuffix = "Shop",
  footerText = "Venda proibida para menores de 18 anos. © 2026 {store_name}{store_suffix}.",
  ageGateEnabled = true,
}: FooterProps) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  // Substitui placeholders no texto do rodapé
  const footerDisplayText = footerText
    .replace("{store_name}", brandName)
    .replace("{store_suffix}", brandSuffix);

  return (
    <footer className="mt-20 bg-ink text-paper" style={{ paddingBottom: `env(safe-area-inset-bottom)` }}>
      <div className="hazard h-3 border-b-[3px] border-paper/20" aria-hidden="true" />
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5 px-6 py-8">
        <div className="flex items-center gap-4">
          {ageGateEnabled && <span aria-hidden="true" className="sticker size-14 text-lg">+18</span>}
          <span className="font-display text-2xl">
            {brandName}<span className="text-sun">{brandSuffix}</span>
          </span>
        </div>
        <nav aria-label="Rodapé" className="flex flex-wrap gap-x-6 gap-y-1 font-bold">
          <Link href="/produtos" className="hover:text-sun">Produtos</Link>
          <Link href="/monte-seu-kit" className="hover:text-sun">Monte seu kit</Link>
          <Link href="/#como-funciona" className="hover:text-sun">Como funciona</Link>
          <Link href="/carrinho" className="hover:text-sun">Sacola</Link>
        </nav>
        {ageGateEnabled && (
          <p className="w-full border-t-2 border-dashed border-paper/30 pt-4 text-paper/80">
            {footerDisplayText}
          </p>
        )}
      </div>
    </footer>
  );
}
