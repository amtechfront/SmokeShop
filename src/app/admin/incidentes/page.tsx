import Link from "next/link";
import { requireIncidentAuth, getSecurityStats } from "@/lib/security-log";
import { getAllBans } from "@/lib/ip-ban";

export default async function IncidentPage() {
  await requireIncidentAuth();

  const stats = await getSecurityStats();
  const bannedIps = await getAllBans();

  return (
    <div className="mx-auto max-w-6xl px-5 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-terra/20 pb-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold">Relatórios de Incidentes<span className="text-folha-700"> SmokeShop</span></h1>
          <p className="text-muted">Monitoramento de eventos de segurança e tentativas de ataque.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin" className="btn-primary">Voltar ao Painel</Link>
          <form action="/admin/incidentes/logout" method="POST">
            <button type="submit" className="ghost-btn">Sair</button>
          </form>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="hud p-4">
          <p className="text-xs text-muted uppercase tracking-wider">Total de Incidentes</p>
          <p className="text-3xl font-extrabold text-terra-800">{stats.total}</p>
        </div>
        <div className="hud p-4 border border-ouro/20">
          <p className="text-xs text-ouro uppercase tracking-wider">Críticos</p>
          <p className="text-3xl font-extrabold text-ouro">{stats.bySeverity.critical || 0}</p>
        </div>
        <div className="hud p-4 border border-terra-600/20">
          <p className="text-xs text-terra-600 uppercase tracking-wider">Altos</p>
          <p className="text-3xl font-extrabold text-terra-600">{stats.bySeverity.high || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="hud p-4">
          <h2 className="text-lg font-semibold mb-4">Incidentes por Severidade</h2>
          <ul className="space-y-3">
            {Object.entries(stats.bySeverity).map(([sev, count]) => (
              <li key={sev} className="flex justify-between text-sm">
                <span className={sev === "critical" ? "text-ouro" : sev === "high" ? "text-terra-600" : "text-muted"}>
                  {sev.charAt(0).toUpperCase() + sev.slice(1)}
                </span>
                <span className="font-mono">{count}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="hud p-4">
          <h2 className="text-lg font-semibold mb-4">Incidentes por Tipo</h2>
          <ul className="space-y-3">
            {Object.entries(stats.byType).map(([type, count]) => (
              <li key={type} className="flex justify-between text-sm truncate">
                <span className="text-muted">{type}</span>
                <span className="font-mono">{count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="hud p-4">
        <h2 className="text-lg font-semibold mb-4">Incidentes Recentes</h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-terra/20">
              <th className="pb-2 text-muted">Horário</th>
              <th className="pb-2 text-muted">Tipo</th>
              <th className="pb-2 text-muted">Caminho</th>
              <th className="pb-2 text-muted">Severidade</th>
              <th className="pb-2 text-muted">Descrição</th>
            </tr>
          </thead>
          <tbody>
            {stats.recent.map((e, idx) => (
              <tr key={e.id ?? idx} className="border-b border-terra/10">
                <td className="py-2 text-muted font-mono">{e.timestamp ? new Date(e.timestamp).toLocaleString("pt-BR") : "-"}</td>
                <td className="py-2 text-muted">{e.eventType}</td>
                <td className="py-2 text-muted font-mono">{e.path}</td>
                <td className="py-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                    e.severity === "critical" ? "bg-ouro/20 text-ouro" :
                    e.severity === "high" ? "bg-terra-600/20 text-terra-600" :
                    e.severity === "medium" ? "bg-terra-400/20 text-terra-400" :
                    "bg-terra-200 text-muted"
                  }`}>
                    {e.severity}
                  </span>
                </td>
                <td className="py-2 text-ink-muted truncate max-w-xs">{e.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {stats.recent.length === 0 && (
          <p className="text-muted text-center py-4">Nenhum incidente registrado ainda.</p>
        )}
      </div>

      {bannedIps.length > 0 && (
        <div className="mt-8 p-4 bg-terra-800/30 rounded-lg border border-terra-600/40">
          <h2 className="text-lg font-semibold text-terra-600 mb-4">IPs Bloqueados Temporariamente</h2>
          <p className="text-sm text-terra-300 mb-4">
            Esses IPs estão bloqueados por 5 minutos devido a muitas tentativas falhas. O bloqueio expira automaticamente.
          </p>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-terra-600/20">
                <th className="pb-2 text-terra-300">IP</th>
                <th className="pb-2 text-terra-300">Motivo</th>
                <th className="pb-2 text-terra-300">Tentativas</th>
                <th className="pb-2 text-terra-300">Tempo Restante</th>
              </tr>
            </thead>
            <tbody>
              {bannedIps.map((ban) => (
                <tr key={ban.ip} className="border-b border-terra-600/10">
                  <td className="py-2 text-terra-300 font-mono">{ban.ip}</td>
                  <td className="py-2 text-terra-300 truncate max-w-xs">{ban.reason}</td>
                  <td className="py-2 text-terra-300 font-mono">{ban.attempts}</td>
                  <td className="py-2 text-terra-300 font-mono">
                    {Math.ceil(ban.remainingMs / 1000)}s
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
