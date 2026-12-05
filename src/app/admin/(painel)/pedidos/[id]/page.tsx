import Link from "next/link";
import { notFound } from "next/navigation";
import { updateOrderStatusAction } from "@/app/admin/actions";
import { getOrder } from "@/lib/admin-data";
import { formatBRL, formatDateTime } from "@/lib/format";
import { CHANNEL_LABEL, ORDER_STATUSES, STATUS_LABEL } from "@/lib/order-labels";

export default async function PedidoPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { id } = await params;
  const { ok, erro } = await searchParams;
  const data = await getOrder(id);
  if (!data) notFound();
  const { order, items, stockApplied } = data;

  return (
    <>
      <Link href="/admin" className="text-ink-muted hover:text-folha-700 transition-colors">← Voltar para os pedidos</Link>
      <h1 className="mt-4 text-2xl font-extrabold">Pedido #{order.id}</h1>
      <p className="mt-2 flex flex-wrap items-center gap-3 text-lg">
        <span className={`badge badge-${order.status}`}>{STATUS_LABEL[order.status]}</span>
        <span className="text-ink-muted">{CHANNEL_LABEL[order.channel] ?? order.channel} · criado em {formatDateTime(order.createdAt)}</span>
      </p>

      {ok && <p role="status" className="alert-ok mt-6">Pedido atualizado.</p>}
      {erro && <p role="alert" className="alert mt-6">Não foi possível atualizar o pedido.</p>}

      <div className="mt-6 overflow-x-auto">
        <table className="table">
          <caption className="sr-only">Itens do pedido</caption>
          <thead><tr><th scope="col">Item</th><th scope="col">Tamanho</th><th scope="col">Qtd</th><th scope="col">Valor</th></tr></thead>
          <tbody>
            {items.map((it, i) => (
              <tr key={i}>
                <td>{it.productName}{it.details && <span className="block text-ink-muted text-sm">{it.details}</span>}</td>
                <td>{it.size}</td>
                <td>{it.quantity}</td>
                <td>{formatBRL((it.unitCents * it.quantity) / 100)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 flex items-baseline justify-between border-t border-terra pt-4 text-xl">
        <span className="text-ink-muted">Total</span><strong className="text-3xl text-terra-800">{formatBRL(order.totalCents / 100)}</strong>
      </p>
      <p className="mt-3 text-ink-muted">
        {stockApplied ? "O estoque deste pedido já foi baixado." : "O estoque só é baixado quando o pedido vira pago ou enviado."}
        {order.mpPaymentId && ` Pagamento no Mercado Pago: ${order.mpPaymentId}.`}
      </p>

      <h2 className="mt-8 text-base font-bold mb-3">Mudar status</h2>
      <div className="mt-3 flex flex-wrap gap-3">
        {ORDER_STATUSES.filter((s) => s !== order.status).map((s) => (
          <form key={s} action={updateOrderStatusAction}>
            <input type="hidden" name="id" value={order.id} />
            <input type="hidden" name="status" value={s} />
            <button type="submit" className="ghost-btn">{STATUS_LABEL[s]}</button>
          </form>
        ))}
      </div>
    </>
  );
}
