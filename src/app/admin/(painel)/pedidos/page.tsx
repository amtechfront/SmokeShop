import Link from "next/link";
import { getOrders } from "@/lib/orders";
import { formatBRL } from "@/lib/format";
import { ORDER_STATUSES, STATUS_LABEL, STATUS_COLOR, type OrderStatus } from "@/lib/order-labels";

export default async function PedidosPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status, q } = await searchParams;
  const filter = ORDER_STATUSES.includes(status as OrderStatus) ? status : undefined;
  const query = (q ?? "").trim();
  const orders = await getOrders({ status: filter, q: query || undefined });

  return (
    <>
      <h1 className="text-2xl font-extrabold">Pedidos</h1>
      <p className="mt-2 text-xl text-muted">Gestão completa de pedidos e status.</p>

      {/* Busca rápida destacada */}
      <div className="card mt-6 p-6 flex flex-col sm:flex-row gap-3">
          <label className="text-muted font-medium">Buscar pedido, cliente ou telefone</label>
          <input
            type="text"
            name="q"
            defaultValue={query}
            placeholder="#123456, João, 11999999999..."
            className="input flex-1"
          />
          <select name="status" className="input">
            <option value="">Todos os status</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_LABEL[s]}</option>
            ))}
          </select>
          <button type="button" className="btn-primary">Buscar</button>
        </div>

      {/* Resumo rápido */}
      <dl className="mt-6 grid gap-4 sm:grid-cols-4">
        <div className="card p-5">
          <dt className="text-muted">Total de pedidos</dt>
          <dd className="text-3xl font-bold">{orders.length}</dd>
        </div>
        <div className="card p-5">
          <dt className="text-muted">Aguardando pagamento</dt>
          <dd className="text-3xl font-bold text-amber-700">{orders.filter((o) => o.status === "aguardando_pagamento").length}</dd>
        </div>
        <div className="card p-5">
          <dt className="text-muted">Pagos / enviados</dt>
          <dd className="text-3xl font-bold text-leaf">{orders.filter((o) => o.status !== "aguardando_pagamento" && o.status !== "cancelado").length}</dd>
        </div>
        <div className="card p-5">
          <dt className="text-muted">Cancelados</dt>
          <dd className="text-3xl font-bold text-rose-700">{orders.filter((o) => o.status === "cancelado").length}</dd>
        </div>
      </dl>

      {orders.length === 0 ? (
        <p className="mt-8 text-xl text-muted">Nenhum pedido encontrado.</p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="table">
            <caption className="sr-only">Lista de pedidos</caption>
            <thead>
              <tr>
                <th scope="col">Pedido</th>
                <th scope="col">Cliente</th>
                <th scope="col">Telefone</th>
                <th scope="col">Canal</th>
                <th scope="col">Status</th>
                <th scope="col">Total</th>
                <th scope="col">Ações</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link href={`/admin/pedidos/${o.id}`} className="font-bold text-leaf underline underline-offset-4">
                      #{o.id}
                    </Link>
                  </td>
                  <td>{o.customerName || "—"}</td>
                  <td>{o.customerPhone || "—"}</td>
                  <td>
                    {o.channel === "whatsapp" ? (
                      <span className="badge bg-amber-100 text-amber-800 border-amber-200">WhatsApp</span>
                    ) : (
                      <span className="badge bg-bg-soft text-muted">Checkout</span>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${STATUS_COLOR[o.status as keyof typeof STATUS_COLOR]}`}>
                      {STATUS_LABEL[o.status as keyof typeof STATUS_LABEL]}
                    </span>
                  </td>
                  <td>{formatBRL(o.totalCents / 100)}</td>
                  <td>
                    <Link href={`/admin/pedidos/${o.id}`} className="btn-secondary text-xs">Ver detalhes</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
