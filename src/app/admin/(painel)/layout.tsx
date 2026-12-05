import Link from "next/link";
import { logoutAction } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/auth";

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  const links = [
    { href: "/admin", label: "Pedidos" },
    { href: "/admin/produtos", label: "Produtos" },
    { href: "/admin/estampas", label: "Estampas" },
    { href: "/admin/incidentes", label: "Relatorios" },
    { href: "/", label: "Ver a loja" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-6 wrap">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-terra pb-6 mb-8">
        <span className="font-display text-base font-extrabold text-terra-800">
          Tab<span className="text-folha-700">acaria</span> <span className="text-ink-muted">painel</span>
        </span>
        <nav aria-label="Painel" className="flex flex-wrap items-center gap-2">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="min-h-11 rounded px-3 py-2 text-lg font-semibold hover:text-folha-700 transition-colors">{l.label}</Link>
          ))}
          <form action={logoutAction}>
            <button type="submit" className="ghost-btn !min-h-11 !px-4 !py-2">Sair</button>
          </form>
        </nav>
      </header>
      <div className="py-4">{children}</div>
    </div>
  );
}
