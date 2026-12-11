import Link from "next/link";
import type { InArgs } from "@libsql/client";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { TICKET_LABEL, isTicketStatus } from "@/lib/tickets";

export const dynamic = "force-dynamic";

const FILTROS = [
  { valor: "", texto: "Todos" },
  { valor: "aberto", texto: "Abertos" },
  { valor: "respondido", texto: "Respondidos" },
  { valor: "fechado", texto: "Fechados" },
];

const COR: Record<string, string> = {
  aberto: "bg-[#f2b705] text-[#17110b]",
  respondido: "bg-[#2f9e4f] text-white",
  fechado: "bg-[#17110b] text-[#f4e8c8]",
};

export default async function AdminTicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; erro?: string }>;
}) {
  await requireAdmin();
  const { status, erro } = await searchParams;
  const filtro = isTicketStatus(status) ? status : "";

  const db = await getDb();
  const { rows } = await db.execute({
    sql: `SELECT t.id, t.subject, t.status, t.created_at, t.updated_at,
                 u.name AS customer_name, u.email AS customer_email,
                 (SELECT COUNT(*) FROM ticket_replies r WHERE r.ticket_id = t.id) AS replies
          FROM support_tickets t
          JOIN users u ON u.id = t.user_id
          ${filtro ? "WHERE t.status = ?" : ""}
          ORDER BY CASE t.status WHEN 'aberto' THEN 0 WHEN 'respondido' THEN 1 ELSE 2 END,
                   t.updated_at DESC`,
    args: (filtro ? [filtro] : []) as InArgs,
  });

  const tickets = (rows as unknown[]).map((r) => {
    const x = r as Record<string, unknown>;
    return {
      id: String(x.id),
      subject: String(x.subject),
      status: String(x.status),
      updatedAt: String(x.updated_at),
      name: String(x.customer_name),
      email: String(x.customer_email),
      replies: Number(x.replies),
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold">Tickets de suporte</h1>
        <p className="mt-1 text-sm text-[#5b4a33]">
          Mensagens que os clientes mandaram pela área do cliente. Os abertos aparecem primeiro.
        </p>
      </div>

      {erro && (
        <p className="rounded-lg border-2 border-[#17110b] bg-[#fbd9d5] p-3 text-sm font-bold">
          Não deu certo: {erro === "nao-encontrado" ? "esse ticket não existe mais." : "tenta de novo."}
        </p>
      )}

      <nav className="flex flex-wrap gap-2" aria-label="Filtrar por status">
        {FILTROS.map((f) => {
          const ativo = f.valor === filtro;
          return (
            <Link
              key={f.valor || "todos"}
              href={f.valor ? `/admin/tickets?status=${f.valor}` : "/admin/tickets"}
              className={`rounded-full border-2 border-[#17110b] px-4 py-1.5 text-sm font-bold ${
                ativo ? "bg-[#f2b705]" : "bg-[#fff8e6] hover:bg-[#f2b705]/40"
              }`}
              aria-current={ativo ? "page" : undefined}
            >
              {f.texto}
            </Link>
          );
        })}
      </nav>

      {tickets.length === 0 ? (
        <p className="rounded-xl border-2 border-dashed border-[#17110b]/40 p-8 text-center text-[#5b4a33]">
          Nenhum ticket por aqui.
        </p>
      ) : (
        <ul className="space-y-3">
          {tickets.map((t) => (
            <li key={t.id}>
              <Link
                href={`/admin/tickets/${t.id}`}
                className="flex flex-col gap-2 rounded-xl border-2 border-[#17110b] bg-[#fff8e6] p-4 shadow-[4px_4px_0_#17110b] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="break-words text-lg font-extrabold">{t.subject}</p>
                  <p className="break-words text-sm text-[#5b4a33]">
                    {t.name} · {t.email}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span className="text-[#5b4a33]">
                    {t.replies} {t.replies === 1 ? "resposta" : "respostas"}
                  </span>
                  <span className="text-[#5b4a33]">{new Date(t.updatedAt).toLocaleString("pt-BR")}</span>
                  <span
                    className={`rounded-full border-2 border-[#17110b] px-3 py-0.5 text-xs font-extrabold uppercase ${
                      COR[t.status] ?? "bg-[#f4e8c8]"
                    }`}
                  >
                    {isTicketStatus(t.status) ? TICKET_LABEL[t.status] : t.status}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
