import "server-only";

import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import Link from "next/link";

export default async function ClientesPage() {
  await requireAdmin();

  const db = await getDb();

  // Agrupa pedidos por cliente (telefone/nome) para mostrar histórico e total gasto
  const ordersRes = await db.execute(`
    SELECT o.id, o.customer_name, o.customer_phone, o.total_cents, o.status, o.created_at
    FROM orders o
    WHERE o.customer_phone <> ''
    ORDER BY o.created_at DESC
  `);

  const rows = ordersRes.rows as unknown[];
  const clientesMap = new Map<string, {
    nome: string;
    telefone: string;
    total: number;
    pedidos: number;
    ultimo: string;
  }>();

  for (const r of rows) {
    const x = r as unknown as Record<string, unknown>;
    const telefone = String(x.customer_phone ?? "");
    const nome = String(x.customer_name ?? "") || telefone;
    const total = Number(x.total_cents ?? 0);
    const criado = String(x.created_at ?? "");

    const existente = clientesMap.get(telefone);
    if (existente) {
      existente.total += total;
      existente.pedidos += 1;
      if (criado > existente.ultimo) existente.ultimo = criado;
    } else {
      clientesMap.set(telefone, { nome, telefone, total, pedidos: 1, ultimo: criado });
    }
  }

  const clientes = Array.from(clientesMap.values()).sort((a, b) => b.total - a.total);

  return (
    <>
      <h1 className="text-2xl font-extrabold">Clientes</h1>
      <p className="mt-2 text-xl text-muted">Histórico de compras e contato direto.</p>

      {clientes.length === 0 ? (
        <div className="mt-6 card p-6">
          <p className="text-muted">Nenhum cliente cadastrado ainda. Os clientes aparecem aqui após a primeira compra.</p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Cliente</th>
                <th scope="col">Telefone</th>
                <th scope="col">Pedidos</th>
                <th scope="col">Total gasto</th>
                <th scope="col">Último pedido</th>
                <th scope="col">Contato</th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((c) => (
                <tr key={c.telefone}>
                  <td className="font-semibold">{c.nome}</td>
                  <td>{c.telefone}</td>
                  <td>{c.pedidos}</td>
                  <td className="font-bold">R$ ${(c.total / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</td>
                  <td className="text-sm text-muted">{new Date(c.ultimo).toLocaleDateString("pt-BR")}</td>
                  <td>
                    <a
                      href={`https://wa.me/${c.telefone.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary text-xs px-3 py-2"
                    >
                      WhatsApp
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-6 text-muted">
        <Link href="/admin" className="font-semibold underline underline-offset-4 hover:text-leaf">← Voltar ao painel</Link>
      </p>
    </>
  );
}
