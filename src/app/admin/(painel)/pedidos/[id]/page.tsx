import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getOrder, setOrderStatus } from "@/lib/orders";
import { formatBRL, formatDateTime } from "@/lib/format";
import { ORDER_STATUSES, STATUS_LABEL, STATUS_COLOR, CHANNEL_LABEL, type OrderStatus } from "@/lib/order-labels";

export default async function PedidoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; erro?: string }>;
}) {
  const { id } = await params;
  const { ok, erro } = await searchParams;
  const order = await getOrder(id);
  if (!order) notFound();

  async function updateStatus(formData: FormData) {
    "use server";
    const nextStatus = String(formData.get("status") ?? "");
    const trackingCode = String(formData.get("trackingCode") ?? "");
    if (!ORDER_STATUSES.includes(nextStatus as OrderStatus)) return redirect(`/admin/pedidos/${id}?erro=1`);
    await setOrderStatus(id, nextStatus as OrderStatus, trackingCode || undefined);
    redirect(`/admin/pedidos/${id}?ok=1`);
  }

  const isSent = order.status === "enviado";
  const canRestoreStock = order.status !== "cancelado" && order.status !== "reembolsado";

  return (
    <>
      <Link href="/admin/pedidos" className="text-muted hover:text-leaf">← Voltar para os pedidos</Link>
      <h1 className="mt-4 text-2xl font-extrabold">Pedido #{order.id}</h1>
      <p className="mt-2 flex flex-wrap items-center gap-3 text-lg">
        <span className={`badge ${STATUS_COLOR[order.status as keyof typeof STATUS_COLOR]}`}>
          {STATUS_LABEL[order.status as keyof typeof STATUS_LABEL]}
        </span>
        <span className="text-muted">{CHANNEL_LABEL[order.channel] ?? order.channel} · criado em {formatDateTime(order.createdAt)}</span>
      </p>

      {ok && <p role="status" className="alert alert-ok mt-6">Pedido atualizado com sucesso.</p>}
      {erro && <p role="alert" className="alert mt-6">Não foi possível atualizar o pedido.</p>}

      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Dados do cliente</h2>
        <dl className="grid gap-2 sm:grid-cols-2 text-sm">
          <dt className="text-muted">Nome</dt><dd className="font-semibold">{order.customerName || "Não informado"}</dd>
          <dt className="text-muted">Telefone</dt><dd className="font-semibold">{order.customerPhone || "Não informado"}</dd>
          {order.customerPhone && order.channel === "whatsapp" && (
            <>
              <dt className="text-muted">Conversa</dt>
              <dd className="font-semibold">
                <a
                  href={`https://wa.me/${order.customerPhone.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-leaf font-bold underline underline-offset-4 hover:text-leaf"
                >
                  <span aria-hidden="true">💬</span> Abrir conversa com o cliente
                </a>
              </dd>
            </>
          )}
          <dt className="text-muted">E-mail</dt><dd className="font-semibold">{order.customerEmail || "Não informado"}</dd>
          <dt className="text-muted">Endereço</dt><dd className="font-semibold">{order.shippingAddress || "Não informado"}</dd>
        </dl>
      </section>

      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Itens do pedido</h2>
        <table className="table mt-4">
          <thead>
            <tr>
              <th scope="col">Produto</th>
              <th scope="col">Qtd</th>
              <th scope="col">Valor unit.</th>
              <th scope="col">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((it) => (
              <tr key={it.productName + it.quantity}>
                <td>
                  {it.productName}
                  {it.variantLabel && <span className="block text-xs text-muted">Variação: {it.variantLabel}</span>}
                </td>
                <td>{it.quantity}</td>
                <td>{formatBRL(it.unitCents / 100)}</td>
                <td>{formatBRL((it.unitCents * it.quantity) / 100)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <p className="mt-4 flex items-baseline justify-between border-t border-ink/20 pt-4 text-xl">
        <span className="text-muted">Total</span>
        <strong className="text-3xl">{formatBRL(order.totalCents / 100)}</strong>
      </p>

      {isSent && (
        <section className="card mt-6 p-6">
          <h2 className="text-base font-bold mb-4">Código de rastreio</h2>
          <p className="text-muted">{order.trackingCode || "Não informado"}</p>
        </section>
      )}

      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Alterar status</h2>
        <form action={updateStatus} className="mt-4 flex flex-col sm:flex-row gap-3">
          <input type="hidden" name="id" value={order.id} />
          <select name="status" className="input flex-1">
            {ORDER_STATUSES.filter((s) => s !== order.status).map((s) => (
              <option key={s} value={s}>{STATUS_LABEL[s]}</option>
            ))}
          </select>
          {isSent ? (
            <input name="trackingCode" defaultValue={order.trackingCode} placeholder="Código de rastreio" className="input flex-1" />
          ) : null}
          <button type="submit" className="btn-primary">Atualizar status</button>
        </form>

        {canRestoreStock && (
          <form action={updateStatus} className="mt-4">
            <input type="hidden" name="id" value={order.id} />
            <input type="hidden" name="status" value="cancelado" />
            <button type="submit" className="btn-secondary text-rose-600">Cancelar pedido (estornar estoque)</button>
          </form>
        )}
        {order.status === "cancelado" || order.status === "reembolsado" && (
          <form action={updateStatus} className="mt-4">
            <input type="hidden" name="id" value={order.id} />
            <input type="hidden" name="status" value="reembolsado" />
            <button type="submit" className="btn-secondary text-muted">Reembolsado / Devolução</button>
          </form>
        )}
        {order.status === "entregue" && (
          <p className="mt-2 text-muted text-sm">Pedido entregue. Não há próximos status disponíveis.</p>
        )}
      </section>

      <p className="mt-6 text-muted">
        {order.stockApplied ? "O estoque deste pedido já foi baixado." : "O estoque só é baixado quando o pedido vira pago ou enviado."}
      </p>
    </>
  );
}
