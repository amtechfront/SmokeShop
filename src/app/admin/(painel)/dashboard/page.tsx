import Link from "next/link";
import { getDashboardStats } from "@/lib/stats";
import { formatBRL } from "@/lib/format";

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <>
      <h1 className="text-2xl font-extrabold">Dashboard</h1>
      <p className="mt-2 text-xl text-muted">Estatísticas da loja e produtos mais vendidos.</p>

      <dl className="mt-6 grid gap-4 sm:grid-cols-4">
        <div className="card p-5">
          <dt className="text-muted">Total de pedidos</dt>
          <dd className="text-3xl font-bold">{stats.totalOrders}</dd>
        </div>
        <div className="card p-5">
          <dt className="text-muted">Pagos ou enviados</dt>
          <dd className="text-3xl font-bold">{stats.paidOrders}</dd>
        </div>
        <div className="card p-5">
          <dt className="text-muted">Aguardando contato</dt>
          <dd className="text-3xl font-bold">{stats.waitingOrders}</dd>
        </div>
        <div className="card p-5">
          <dt className="text-muted">Valor vendido</dt>
          <dd className="text-3xl font-bold">{formatBRL(stats.totalRevenueCents / 100)}</dd>
        </div>
      </dl>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold mb-4">Produtos mais vendidos</h2>
        {stats.topProducts.length === 0 ? (
          <p className="text-muted">Nenhum produto vendido ainda.</p>
        ) : (
          <table className="table mt-4">
            <thead>
              <tr>
                <th scope="col">Produto</th>
                <th scope="col">Categoria</th>
                <th scope="col">Vendido</th>
                <th scope="col">Receita</th>
                <th scope="col">Estoque</th>
                <th scope="col">Disponível</th>
              </tr>
            </thead>
            <tbody>
              {stats.topProducts.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td>{p.unitsSold}</td>
                  <td>{formatBRL(p.revenueCents / 100)}</td>
                  <td>{p.stock}</td>
                  <td>{p.available ? "Sim" : "Não"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <p className="mt-8 text-muted">
        <Link href="/admin/produtos" className="font-semibold underline underline-offset-4 hover:text-leaf">Gerenciar produtos</Link>
      </p>
    </>
  );
}
