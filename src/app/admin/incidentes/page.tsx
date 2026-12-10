import Link from "next/link";
import { requireIncidentAuth, getSecurityStats } from "@/lib/security-log";
import { getAllBans } from "@/lib/ip-ban";

const SEVERITY_LABEL: Record<string, { label: string; color: string; bg: string }> = {
  low: { label: "Baixa", color: "text-leaf", bg: "#bfe8c8" },
  medium: { label: "Média", color: "text-sun", bg: "#fbe08a" },
  high: { label: "Alta", color: "text-fire", bg: "#f6b8b2" },
  critical: { label: "Crítica", color: "text-plum", bg: "#d7352b" },
};

const TYPE_LABEL: Record<string, string> = {
  webhook_invalid_signature: "Webhook assinatura inválida",
  webhook_missing_fields: "Webhook campos ausentes",
  webhook_replay: "Webhook replay detectado",
  webhook_processed: "Webhook processado",
  webhook_idempotent_skip: "Webhook duplicado ignorado",
  honeypot_api: "Acesso ao honeypot",
  rate_limit_exceeded: "Limite de requisições excedido",
  login_rate_limit_exceeded: "Limite de login excedido",
  checkout_rate_limit_exceeded: "Limite de checkout excedido",
  incident_login_failed: "Falha no login de incidentes",
  incident_login_failed_no_hash: "Login sem hash configurado",
  incident_login_failed_bad_hash: "Hash de senha inválido",
};

export default async function IncidentPage() {
  await requireIncidentAuth();

  const stats = await getSecurityStats();
  const bannedIps = await getAllBans();

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-6 lg:py-12">
      <div className="stripe mb-8" aria-hidden="true" />

      <div className="flex flex-wrap items-center justify-between gap-4 border-b-4 border-ink pb-4 mb-8">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tighter">
            Relatórios de Incidentes<span className="text-fire"> SmokeShop</span>
          </h1>
          <p className="mt-2 text-muted text-lg">
            Monitoramento de eventos de segurança e tentativas de ataque.
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/admin" className="btn-primary">
            ⬌ Voltar ao Painel
          </Link>
          <form action="/admin/incidentes/logout" method="POST">
            <button type="submit" className="btn-secondary">
              Sair
            </button>
          </form>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
        <div className="hud p-6 border-b-4 border-ink relative overflow-hidden group">
          <div className="absolute right-2 top-2 text-5xl opacity-20">📊</div>
          <p className="text-xs text-muted uppercase tracking-wider font-bold mb-2">
            Total de Incidentes
          </p>
          <p className="text-5xl font-extrabold text-ink">{stats.total}</p>
          <div className="mt-4 flex items-end gap-1">
            <span className="text-xs text-muted">Últimas 24h</span>
            <span className="text-2xl font-bold text-leaf-bright">{stats.recent.length}</span>
          </div>
        </div>
        <div className="hud p-6 border-b-4 border-fire relative overflow-hidden group">
          <div className="absolute right-2 top-2 text-5xl opacity-20">🚨</div>
          <p className="text-xs text-fire uppercase tracking-wider font-bold mb-2">
            Críticos
          </p>
          <p className="text-5xl font-extrabold text-fire">{stats.bySeverity.critical || 0}</p>
        </div>
        <div className="hud p-6 border-b-4 border-leaf relative overflow-hidden group">
          <div className="absolute right-2 top-2 text-5xl opacity-20">🟢</div>
          <p className="text-xs text-leaf uppercase tracking-wider font-bold mb-2">
            Baixos
          </p>
          <p className="text-5xl font-extrabold text-leaf">{stats.bySeverity.low || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        <div className="hud p-6">
          <h2 className="text-xl font-extrabold mb-4 flex items-center gap-2">
            <span>📈</span> Incidentes por Severidade
          </h2>
          <ul className="space-y-3">
            {Object.entries(stats.bySeverity).map(([sev, count]) => {
              const info = SEVERITY_LABEL[sev] || { label: sev, color: "text-muted", bg: "#f4e8c8" };
              const max = Math.max(...Object.values(stats.bySeverity), 1);
              const pct = Math.round((count / max) * 100);
              return (
                <li key={sev} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-3">
                    <span className={`text-sm font-bold ${info.color}`}>
                      {info.label}
                    </span>
                    <span className="text-xs font-mono text-muted">{count}</span>
                  </div>
                  <div className="h-[10px] w-full bg-ink/10 rounded-full overflow-hidden border border-ink">
                    <div
                      className="h-full rounded-none transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: info.bg }}
                    ></div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="hud p-6">
          <h2 className="text-xl font-extrabold mb-4 flex items-center gap-2">
            <span>📋</span> Incidentes por Tipo
          </h2>
          <ul className="space-y-3">
            {Object.entries(stats.byType).map(([type, count]) => (
              <li key={type} className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted truncate max-w-[60%]">
                  {TYPE_LABEL[type] || type}
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-ink">{count}</span>
                  <div className="h-6 w-24 bg-ink/10 rounded-full overflow-hidden border border-ink">
                    <div
                      className="h-full bg-sun"
                      style={{ width: `${Math.min(100, (count / Math.max(...Object.values(stats.byType), 1)) * 100)}%` }}
                    ></div>
                  </div>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="hud p-6 mb-10">
        <h2 className="text-xl font-extrabold mb-4 flex items-center gap-2">
          <span>🕒</span> Incidentes Recentes
        </h2>
        {stats.recent.length === 0 ? (
          <div className="text-center py-8">
            <span className="text-4xl mb-2 block">✅</span>
            <p className="text-muted text-lg">Nenhum incidente registrado ainda.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-ink">
                  <th className="pb-3 text-muted font-bold text-sm uppercase">Horário</th>
                  <th className="pb-3 text-muted font-bold text-sm uppercase">Tipo</th>
                  <th className="pb-3 text-muted font-bold text-sm uppercase">Caminho</th>
                  <th className="pb-3 text-muted font-bold text-sm uppercase">Severidade</th>
                  <th className="pb-3 text-muted font-bold text-sm uppercase">Descrição</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent.map((e, idx) => {
                  const info = SEVERITY_LABEL[e.severity] || { label: e.severity, color: "text-muted", bg: "#f4e8c8" };
                  return (
                    <tr
                      key={e.id ?? idx}
                      className={`border-b border-ink/10 hover:bg-ink/5 transition-colors ${
                        idx % 2 === 0 ? "" : "bg-ink/3"
                      }`}
                    >
                      <td className="py-3 text-muted font-mono text-sm">
                        {e.timestamp ? new Date(e.timestamp).toLocaleString("pt-BR") : "-"}
                      </td>
                      <td className="py-3 text-sm text-muted truncate max-w-[200px]">
                        {TYPE_LABEL[e.eventType] || e.eventType}
                      </td>
                      <td className="py-3 text-muted font-mono text-sm truncate max-w-[150px]">
                        {e.path}
                      </td>
                      <td className="py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-bold border border-ink ${info.color}`}>
                          {info.label}
                        </span>
                      </td>
                      <td className="py-3 text-sm truncate max-w-xs">
                        {e.description}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {bannedIps.length > 0 && (
        <div className="hud p-6 border-b-4 border-leaf-bright bg-ink/5">
          <h2 className="text-xl font-extrabold mb-4 flex items-center gap-2">
            <span>🚫</span> IPs Bloqueados Temporariamente
          </h2>
          <p className="text-sm text-muted mb-4">
            Esses IPs estão bloqueados por 5 minutos devido a muitas tentativas falhas.
            O bloqueio expira automaticamente.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-ink">
                  <th className="pb-3 text-leaf-bright font-bold text-sm uppercase">IP</th>
                  <th className="pb-3 text-leaf-bright font-bold text-sm uppercase">Motivo</th>
                  <th className="pb-3 text-leaf-bright font-bold text-sm uppercase">Tentativas</th>
                  <th className="pb-3 text-leaf-bright font-bold text-sm uppercase">Tempo Restante</th>
                </tr>
              </thead>
              <tbody>
                {bannedIps.map((ban) => (
                  <tr key={ban.ip} className="border-b border-ink/10">
                    <td className="py-3 text-ink font-mono font-bold">{ban.ip}</td>
                    <td className="py-3 text-sm text-muted truncate max-w-xs">
                      {ban.reason}
                    </td>
                    <td className="py-3 text-sm font-mono text-ink">{ban.attempts}</td>
                    <td className="py-3 text-sm font-mono text-leaf-bright font-bold">
                      {Math.ceil(ban.remainingMs / 1000)}s
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
