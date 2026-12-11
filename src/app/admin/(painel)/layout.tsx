import Link from "next/link";
import { logoutAction } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/auth";
import { BRAND } from "@/lib/brand";

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  const links = [
    { href: "/admin", label: "Pedidos" },
    { href: "/admin/dashboard", label: "Dashboard" },
    { href: "/admin/produtos", label: "Produtos" },
    { href: "/admin/categorias", label: "Categorias" },
    { href: "/admin/cupons", label: "Cupons" },
    { href: "/admin/vitrine", label: "Vitrine" },
    { href: "/admin/clientes", label: "Clientes" },
    { href: "/admin/configuracoes", label: "Configurações" },
    { href: "/admin/seguranca", label: "Segurança" },
    { href: "/admin/tickets", label: "Tickets" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 py-6 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/20 pb-4">
        <span className="font-display text-base font-extrabold">
          {BRAND.name}<span className="accent-text"> {BRAND.suffix}</span> <span className="text-muted">painel</span>
        </span>
        <nav aria-label="Painel" className="flex flex-wrap items-center gap-2">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="min-h-11 rounded px-3 py-2 text-lg font-semibold hover:text-leaf">{l.label}</Link>
          ))}
          <Link href="/" className="min-h-11 rounded px-3 py-2 text-lg text-muted hover:text-leaf">Ver a loja</Link>
          <form action={logoutAction}>
            <button type="submit" className="btn-secondary !min-h-11 !px-4 !py-2">Sair</button>
          </form>
        </nav>
      </header>
      <div className="py-8">{children}</div>
    </div>
  );
}
