import { getSecurityStats, getSecurityEvents, requireIncidentAuth } from "@/lib/security-log";
import { formatDateTime } from "@/lib/format";
import Link from "next/link";

const SEVERITY_COLOR: Record<string, string> = {
  low: "text-leaf",
  medium: "text-sun",
  high: "text-fogo",
  critical: "text-ink font-bold",
};

const SEVERITY_BADGE: Record<string, string> = {
  low: "badge-low",
  medium: "badge-medium",
  high: "badge-high",
  critical: "badge-critical",
};

export default async function SegurancaPage() {
  await requireIncidentAuth();
  const stats = await getSecurityStats();
  const events = await getSecurityEvents(50);

  return (
    <div className="mx-auto max-w-6xl px-5 py-6 sm:px-6">
      <h1 className="text-2xl font-extrabold">Relatório de Segurança</h1>

      <dl className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-5 border-ink/10">
          <dt className="text-muted">Eventos totais</dt>
          <dd className="text-3xl font-bold">{stats.total}</dd>
        </div>
        <div className="card p-5 border-ink/10">
          <dt className="text-muted">Críticos</dt>
          <dd className={`text-3xl font-bold ${SEVERITY_COLOR.critical}`}>{stats.bySeverity.critical ?? 0}</dd>
        </div>
        <div className="card p-5 border-ink/10">
          <dt className="text-muted">Altos</dt>
          <dd className={`text-3xl font-bold ${SEVERITY_COLOR.high}`}>{stats.bySeverity.high ?? 0}</dd>
        </div>
        <div className="card p-5 border-ink/10 sm:col-span-2 md:col-span-1">
          <dt className="text-muted">Médios</dt>
          <dd className={`text-3xl font-bold ${SEVERITY_COLOR.medium}`}>{stats.bySeverity.medium ?? 0}</dd>
        </div>
        <div className="card p-5 border-ink/10 sm:col-span-2 md:col-span-1">
          <dt className="text-muted">Baixos</dt>
          <dd className={`text-3xl font-bold ${SEVERITY_COLOR.low}`}>{stats.bySeverity.low ?? 0}</dd>
        </div>
      </dl>

      {Object.keys(stats.byType).length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-bold text-ink mb-3">Eventos por tipo</h2>
          <ul className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
            {Object.entries(stats.byType).map(([type, count]) => (
              <li key={type} className="card p-4 flex items-center justify-between">
                <span className="text-muted">{type}</span>
                <span className="font-bold">{count}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-bold text-ink mb-3">Últimos eventos</h2>

        {events.length === 0 ? (
          <p className="text-xl text-muted">Nenhum evento de segurança registrado ainda.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="table">
                <caption className="sr-only">Eventos de segurança recentes</caption>
                <thead>
                  <tr>
                    <th scope="col">Data</th>
                    <th scope="col">Tipo</th>
                    <th scope="col">Severidade</th>
                    <th scope="col">Caminho</th>
                    <th scope="col">Descrição</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((e) => (
                    <tr key={e.id}>
                      <td>{e.timestamp ? formatDateTime(e.timestamp) : "—"}</td>
                      <td className="font-medium">{e.eventType}</td>
                      <td>
                        <span className={`badge ${SEVERITY_BADGE[e.severity] ?? "badge-low"} ${SEVERITY_COLOR[e.severity] ?? ""}`}>
                          {e.severity}
                        </span>
                      </td>
                      <td className="text-muted text-sm">{e.path}</td>
                      <td className="text-sm">{e.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-xs text-muted text-right">
              Mostrando os {events.length} eventos mais recentes.
            </p>
          </>
        )}
      </section>

      <nav className="mt-10">
        <Link href="/admin" className="btn-secondary">Voltar ao painel</Link>
      </nav>
    </div>
  );
}
