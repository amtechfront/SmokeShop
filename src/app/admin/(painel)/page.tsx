import Link from "next/link";
import { listOrders, orderSummary } from "@/lib/admin-data";
import { formatBRL, formatDateTime } from "@/lib/format";
import { CHANNEL_LABEL, isOrderStatus, ORDER_STATUSES, STATUS_LABEL } from "@/lib/order-labels";

export default async function PedidosPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const filter = isOrderStatus(status) ? status : undefined;
  const [orders, summary] = await Promise.all([listOrders(filter), orderSummary()]);

  return (
    <>
      <h1 className="text-2xl font-extrabold mb-6">Pedidos</h1>

      <dl className="mt-6 grid gap-4 sm:grid-cols-3 mb-10">
        <div className="hud p-5">
          <dt className="text-ink-muted text-sm">Aguardando</dt>
          <dd className="text-3xl font-bold text-terra-800">{summary.waiting}</dd>
        </div>
        <div className="hud p-5">
          <dt className="text-ink-muted text-sm">Pagos ou enviados</dt>
          <dd className="text-3xl font-bold text-folha-700">{summary.paid}</dd>
        </div>
        <div className="hud p-5">
          <dt className="text-ink-muted text-sm">Valor vendido</dt>
          <dd className="text-3xl font-bold text-ouro">{formatBRL(summary.paidCents / 100)}</dd>
        </div>
      </dl>

      <nav aria-label="Filtrar por status" className="mt-8 flex flex-wrap gap-2 mb-8">
        <Link href="/admin" className="size-btn inline-flex items-center px-3 py-2 border rounded text-sm font-medium transition-all duration-200 var(--ease-out) {!filter ? 'bg-terra-800 text-terra-50 border-terra-800' : 'border-terra-300 text-ink-muted hover:bg-terra-100'}">Todos</Link>
        {ORDER_STATUSES.map((s) => (
          <Link key={s} href={`/admin?status=${s}`} className={`size-btn inline-flex items-center px-3 py-2 border rounded text-sm font-medium transition-all duration-200 var(--ease-out) ${filter === s ? 'bg-terra-800 text-terra-50 border-terra-800' : 'border-terra-300 text-ink-muted hover:bg-terra-100'}`}>
            {STATUS_LABEL[s]}
          </Link>
        ))}
      </nav>

      {orders.length === 0 ? (
        <p className="mt-8 text-xl text-ink-muted">Nenhum pedido por aqui ainda.</p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="table">
            <caption className="sr-only">Lista de pedidos</caption>
            <thead>
              <tr><th scope="col">Pedido</th><th scope="col">Data</th><th scope="col">Canal</th><th scope="col">Status</th><th scope="col">Total</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><Link href={`/admin/pedidos/${o.id}`} className="font-bold text-terra-800 underline underline-offset-4">#{o.id}</Link></td>
                  <td>{formatDateTime(o.createdAt)}</td>
                  <td>{CHANNEL_LABEL[o.channel] ?? o.channel}</td>
                  <td><span className={`badge badge-${o.status}`}>{STATUS_LABEL[o.status]}</span></td>
                  <td>{formatBRL(o.totalCents / 100)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
