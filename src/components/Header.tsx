"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/components/CartProvider";

export function Header() {
  const { count } = useCart();
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return (
    <header className="sticky top-0 z-40 border-b border-terra bg-terra-surface/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-6 wrap">
        <Link href="/" className="font-display text-lg font-extrabold tracking-tight text-terra-800">
          Tab<span className="text-folha">acaria</span>
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-1 sm:gap-3">
          <Link href="/#disponiveis" className="hidden min-h-11 items-center rounded px-3 text-lg font-semibold transition-colors hover:text-folha-700 sm:inline-flex">
            Coleção
          </Link>
          <Link href="/carrinho" className="ghost-btn !min-h-11 !px-4 !py-2">
            Sacola
            <span aria-live="polite" className="rounded-full bg-terra-800 px-2 text-sm text-terra-50">
              {count}
              <span className="sr-only"> {count === 1 ? "item" : "itens"}</span>
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
