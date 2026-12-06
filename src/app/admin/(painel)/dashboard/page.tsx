import Link from "next/link";
import { getOrders } from "@/lib/orders";
import { getProducts } from "@/lib/catalog";
import { formatBRL } from "@/lib/format";
import { COUNTS_AS_SOLD, type OrderStatus } from "@/lib/order-labels";

export default async function DashboardPage() {
  const allOrders = await getOrders({});
  const products = await getProducts();

  const paid = allOrders.filter((o) => COUNTS_AS_SOLD.includes(o.status as OrderStatus));
  const waiting = allOrders.filter((o) => o.status === "aguardando_pagamento").length;
  const totalRevenue = paid.reduce((sum, o) => sum + o.totalCents, 0);
  const avgTicket = paid.length > 0 ? totalRevenue / paid.length : 0;

  const now = new Date();
  const last7Days: Array<{ label: string; revenue: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(now.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const dayOrders = allOrders.filter((o) => {
      const od = new Date(o.createdAt);
      od.setHours(0, 0, 0, 0);
      return od.getTime() === d.getTime();
    });
    const dayRevenue = dayOrders.filter((o) => COUNTS_AS_SOLD.includes(o.status as OrderStatus)).reduce((sum, o) => sum + o.totalCents, 0);
    last7Days.push({ label: d.toLocaleDateString("pt-BR", { weekday: "short" }), revenue: dayRevenue });
  }

  const lowStock = products.filter((p) => p.available && p.stock > 0 && p.stock <= 5);
  const outOfStock = products.filter((p) => p.available && p.stock === 0);

  return (
    <>
      <h1 className="text-2xl font-extrabold">Dashboard</h1>
      <p className="mt-2 text-xl text-muted">Visão geral da loja.</p>

      <dl className="mt-6 grid gap-4 sm:grid-cols-4">
        <div className="card p-5">
          <dt className="text-muted">Faturamento (pago/enviado)</dt>
          <dd className="text-3xl font-bold">{formatBRL(totalRevenue / 100)}</dd>
        </div>
        <div className="card p-5">
          <dt className="text-muted">Total de pedidos</dt>
          <dd className="text-3xl font-bold">{allOrders.length}</dd>
        </div>
        <div className="card p-5">
          <dt className="text-muted">Ticket médio</dt>
          <dd className="text-3xl font-bold">{formatBRL(avgTicket / 100)}</dd>
        </div>
        <div className="card p-5">
          <dt className="text-muted">Aguardando pagamento</dt>
          <dd className="text-3xl font-bold text-amber-700">{waiting}</dd>
        </div>
      </dl>

      <section className="mt-10 card p-6">
        <h2 className="text-base font-bold mb-4">Vendas dos últimos 7 dias</h2>
        <div className="flex items-end gap-2 h-40">
          {last7Days.map((d) => {
            const max = Math.max(...last7Days.map((x) => x.revenue));
            const height = max === 0 ? 0 : Math.round((d.revenue / max) * 100);
            return (
              <div key={d.label} className="flex flex-col items-center gap-2">
                <div
                  className="w-10 bg-terra rounded-t"
                  style={{ height: `${height}%` }}
                  title={`${d.label}: ${formatBRL(d.revenue / 100)}`}
                ></div>
                <span className="text-xs text-muted">{d.label}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex justify-between text-sm text-muted">
          {last7Days.map((d) => (
            <span key={d.label}>{formatBRL(d.revenue / 100)}</span>
          ))}
        </div>
      </section>

      <section className="mt-10 grid gap-6 sm:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-base font-bold mb-4">Alertas de estoque</h2>
          {outOfStock.length === 0 && lowStock.length === 0 ? (
            <p className="text-muted">Sem alertas de estoque.</p>
          ) : (
            <ul className="space-y-3">
              {outOfStock.map((p) => (
                <li key={p.id} className="flex justify-between items-center">
                  <span>{p.name}</span>
                  <span className="text-rose-600 font-bold">Esgotado</span>
                </li>
              ))}
              {lowStock.map((p) => (
                <li key={p.id} className="flex justify-between items-center">
                  <span>{p.name}</span>
                  <span className="text-amber-600 font-bold">{p.stock} un.</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-6">
          <h2 className="text-base font-bold mb-4">Produtos com menor estoque</h2>
          <p className="text-muted text-sm mb-4">Indica possíveis itens mais vendidos.</p>
          <ul className="space-y-3">
            {[...products]
              .sort((a, b) => b.stock - a.stock)
              .slice(0, 5)
              .map((p) => (
                <li key={p.id} className="flex justify-between items-center">
                  <span>{p.name}</span>
                  <span className="font-bold">{p.stock} un.</span>
                </li>
              ))}
          </ul>
        </div>
      </section>

      <p className="mt-8 text-muted">
        <Link href="/admin/produtos" className="font-semibold underline underline-offset-4 hover:text-leaf">Gerenciar produtos →</Link>
      </p>
    </>
  );
}
