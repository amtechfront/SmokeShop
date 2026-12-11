import Link from "next/link";
import { notFound } from "next/navigation";
import type { InArgs } from "@libsql/client";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { TICKET_LABEL, isTicketStatus } from "@/lib/tickets";
import { replyTicketAction, setTicketStatusAction } from "../actions";

export const dynamic = "force-dynamic";

const AVISOS: Record<string, { texto: string; ruim: boolean }> = {
  respondido: { texto: "Resposta enviada. O cliente já foi avisado.", ruim: false },
  status: { texto: "Status atualizado.", ruim: false },
};
const ERROS: Record<string, string> = {
  mensagem: "Escreve uma resposta (até 2000 letras) antes de enviar.",
  status: "Esse status não é válido.",
};

function data(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR");
}

export default async function AdminTicketPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const { ok, erro } = await searchParams;

  const db = await getDb();
  const { rows } = await db.execute({
    sql: `SELECT t.id, t.subject, t.message, t.status, t.created_at, t.updated_at,
                 u.name AS customer_name, u.email AS customer_email, u.whatsapp AS customer_whatsapp
          FROM support_tickets t
          JOIN users u ON u.id = t.user_id
          WHERE t.id = ?`,
    args: [id] as InArgs,
  });
  const row = rows[0] as unknown as Record<string, unknown> | undefined;
  if (!row) notFound();

  const { rows: replyRows } = await db.execute({
    sql: `SELECT id, author, message, created_at FROM ticket_replies
          WHERE ticket_id = ? ORDER BY created_at ASC`,
    args: [id] as InArgs,
  });

  const status = String(row.status);
  const fechado = status === "fechado";
  const aviso = ok ? AVISOS[ok] : undefined;

  const conversa = [
    { id: "original", autor: "cliente", texto: String(row.message), quando: String(row.created_at) },
    ...(replyRows as unknown[]).map((r) => {
      const x = r as Record<string, unknown>;
      return {
        id: String(x.id),
        autor: String(x.author),
        texto: String(x.message),
        quando: String(x.created_at),
      };
    }),
  ];

  return (
    <div className="space-y-6">
      <Link href="/admin/tickets" className="text-sm font-bold underline underline-offset-4">
        ← Voltar para os tickets
      </Link>

      <div>
        <h1 className="break-words font-display text-3xl font-extrabold">{String(row.subject)}</h1>
        <p className="mt-1 break-words text-sm text-[#5b4a33]">
          {String(row.customer_name)} · {String(row.customer_email)}
          {row.customer_whatsapp ? ` · ${String(row.customer_whatsapp)}` : ""}
        </p>
        <p className="mt-1 text-sm">
          Status: <strong>{isTicketStatus(status) ? TICKET_LABEL[status] : status}</strong>
        </p>
      </div>

      {aviso && (
        <p className="rounded-lg border-2 border-[#17110b] bg-[#d4f0dc] p-3 text-sm font-bold">{aviso.texto}</p>
      )}
      {erro && (
        <p className="rounded-lg border-2 border-[#17110b] bg-[#fbd9d5] p-3 text-sm font-bold">
          {ERROS[erro] ?? "Não deu certo. Tenta de novo."}
        </p>
      )}

      <ol className="space-y-3">
        {conversa.map((m) => {
          const loja = m.autor === "admin";
          return (
            <li
              key={m.id}
              className={`rounded-xl border-2 border-[#17110b] p-4 ${
                loja ? "border-l-[12px] border-l-[#2f9e4f] bg-[#e7f5ea] sm:ml-10" : "bg-[#fff8e6] sm:mr-10"
              }`}
            >
              <p className="text-xs font-extrabold uppercase tracking-wide text-[#5b4a33]">
                {loja ? "Resposta da loja" : "Cliente"} · {data(m.quando)}
              </p>
              <p className="mt-1 whitespace-pre-wrap break-words">{m.texto}</p>
            </li>
          );
        })}
      </ol>

      <form
        action={replyTicketAction}
        className="space-y-3 rounded-xl border-2 border-[#17110b] bg-[#fff8e6] p-4 shadow-[4px_4px_0_#2f9e4f]"
      >
        <input type="hidden" name="id" value={id} />
        <label htmlFor="resposta" className="block text-sm font-extrabold uppercase tracking-wide">
          Sua resposta
        </label>
        <textarea
          id="resposta"
          name="message"
          required
          maxLength={2000}
          rows={5}
          placeholder="Escreve aqui a resposta pro cliente..."
          className="w-full rounded-lg border-2 border-[#17110b] bg-[#f4e8c8] p-3 outline-none focus:border-[#2f9e4f]"
        />
        <button
          type="submit"
          className="rounded-lg border-2 border-[#17110b] bg-[#f2b705] px-5 py-2 font-extrabold shadow-[3px_3px_0_#2f9e4f] hover:bg-[#ffd23f]"
        >
          Enviar resposta
        </button>
        {fechado && (
          <p className="text-xs text-[#5b4a33]">Este ticket está fechado. Responder ele de novo marca como respondido.</p>
        )}
      </form>

      <div className="flex flex-wrap gap-3">
        {fechado ? (
          <form action={setTicketStatusAction}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="status" value="aberto" />
            <button type="submit" className="rounded-lg border-2 border-[#17110b] bg-[#fff8e6] px-4 py-2 text-sm font-bold hover:bg-[#f2b705]/40">
              Reabrir ticket
            </button>
          </form>
        ) : (
          <form action={setTicketStatusAction}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="status" value="fechado" />
            <button type="submit" className="rounded-lg border-2 border-[#17110b] bg-[#17110b] px-4 py-2 text-sm font-bold text-[#f4e8c8] hover:bg-[#d7352b]">
              Fechar ticket
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
