import {
  deleteSecurityEventAction,
  clearOldSecurityEventsAction,
  unbanIpAction,
  getSecurityStatsAction,
} from "./actions";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";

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

type SecurityEvent = {
  id?: string;
  timestamp?: string;
  eventType: string;
  path: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  metadata?: Record<string, string | number | boolean>;
};

export default async function SegurancaPage() {
  await requireAdmin();

  const [stats, eventsResult, bans] = await Promise.all([
    getSecurityStatsAction(),
    (async () => {
      const { getAllSecurityEventsAction } = await import("./actions");
      return getAllSecurityEventsAction();
    })(),
    (async () => {
      const { getAllBans } = await import("@/lib/ip-ban");
      return await getAllBans();
    })(),
  ]);

  const statsData: {
    total: number;
    bySeverity: Record<string, number>;
    byType: Record<string, number>;
    recent: SecurityEvent[];
  } = (stats as {
    total: number;
    bySeverity: Record<string, number>;
    byType: Record<string, number>;
    recent: SecurityEvent[];
  }) || {
    total: 0,
    bySeverity: {},
    byType: {},
    recent: [],
  };

  const events: SecurityEvent[] =
    (eventsResult as { events?: SecurityEvent[] })?.events || [];
  const bansList: {
    ip: string;
    reason: string;
    attempts: number;
    remainingMs: number;
  }[] = bans || [];

  // Estatísticas por hora (últimas 24h)
  const hourlyStats: Record<number, number> = {};
  for (let h = 0; h < 24; h++) hourlyStats[h] = 0;
  for (const e of events) {
    if (!e.timestamp) continue;
    const h = new Date(e.timestamp).getHours();
    hourlyStats[h] = (hourlyStats[h] || 0) + 1;
  }
  const maxHourly = Math.max(...Object.values(hourlyStats), 1);

  // Mitigações por tipo de evento
  const MITIGACOES: Record<string, { texto: string; acao: string }> = {
    webhook_missing_secret: {
      texto: "Configurar MERCADOPAGO_WEBHOOK_SECRET",
      acao: "Defina a variável MERCADOPAGO_WEBHOOK_SECRET no .env.local e na Vercel",
    },
    webhook_invalid_signature: {
      texto: "Verificar assinatura do webhook",
      acao: "Confirme que o segredo do webhook está correto e que o MP está enviando a assinatura",
    },
    rate_limit_exceeded: {
      texto: "Aumentar limite de requisições",
      acao: "Aumente MAX_REQUESTS ou ajuste a janela de tempo em src/lib/rate-limit.ts",
    },
    brute_force_detected: {
      texto: "Bloquear IP temporariamente",
      acao: "O IP já está banido por 5 minutos. Considere aumentar o tempo de banimento",
    },
    sql_injection_attempt: {
      texto: "Revisar validação de entrada",
      acao: "Confirme que todas as queries usam parâmetros parametrizados",
    },
    path_traversal_attempt: {
      texto: "Validar caminhos de arquivo",
      acao: "Sanitize todos os caminhos de arquivo antes de usar no sistema",
    },
  };

  const getMitigacao = (eventType: string) => {
    return MITIGACOES[eventType] || {
      texto: "Revisar manualmente",
      acao: "Investigue a origem deste evento e aplique a correção necessária",
    };
  };

  const getMetadataKeys = (e: SecurityEvent) => {
    if (!e.metadata) return [];
    return Object.entries(e.metadata).filter(
      ([, v]) => v !== undefined && v !== null
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/20 pb-6 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold">Relatório de Segurança</h1>
          <p className="text-muted">
            Monitoramento de eventos de segurança e tentativas de ataque.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin" className="btn-secondary">
            Voltar ao Painel
          </Link>
          <a href="/api/seguranca/export?format=json" className="btn-primary text-sm">
            Exportar JSON
          </a>
          <a href="/api/seguranca/export?format=csv" className="btn-primary text-sm">
            Exportar CSV
          </a>
          <form
            action={clearOldSecurityEventsAction}
            className="flex"
          >
            <input type="hidden" name="days" value="30" />
            <button
              type="submit"
              className="btn-secondary text-sm"
              onClick={(e) => {
                e.preventDefault();
                const days = prompt(
                  "Remover eventos com mais de quantos dias?",
                  "30"
                );
                if (days) {
                  const input = e.currentTarget.form?.querySelector(
                    'input[name="days"]'
                  ) as HTMLInputElement;
                  if (input) input.value = days;
                  e.currentTarget.form?.requestSubmit();
                }
              }}
            >
              Limpar eventos antigos (30+ dias)
            </button>
          </form>
        </div>
      </div>

      {/* Cards de resumo */}
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6 mb-8">
        <div className="card p-5 border-ink/10">
          <dt className="text-muted uppercase text-xs tracking-wider">
            Eventos totais
          </dt>
          <dd className="text-3xl font-bold">
            {statsData.total ?? 0}
          </dd>
        </div>
        <div className="card p-5 border-ink/10">
          <dt className="text-muted uppercase text-xs tracking-wider">
            Críticos
          </dt>
          <dd className={`text-3xl font-bold ${SEVERITY_COLOR.critical}`}>
            {statsData.bySeverity?.critical ?? 0}
          </dd>
        </div>
        <div className="card p-5 border-ink/10">
          <dt className="text-muted uppercase text-xs tracking-wider">
            Altos
          </dt>
          <dd className={`text-3xl font-bold ${SEVERITY_COLOR.high}`}>
            {statsData.bySeverity?.high ?? 0}
          </dd>
        </div>
        <div className="card p-5 border-ink/10">
          <dt className="text-muted uppercase text-xs tracking-wider">
            Médios
          </dt>
          <dd className={`text-3xl font-bold ${SEVERITY_COLOR.medium}`}>
            {statsData.bySeverity?.medium ?? 0}
          </dd>
        </div>
        <div className="card p-5 border-ink/10">
          <dt className="text-muted uppercase text-xs tracking-wider">
            Baixos
          </dt>
          <dd className={`text-3xl font-bold ${SEVERITY_COLOR.low}`}>
            {statsData.bySeverity?.low ?? 0}
          </dd>
        </div>
        <div className="card p-5 border-ink/10">
          <dt className="text-muted uppercase text-xs tracking-wider">
            IPs bloqueados
          </dt>
          <dd className="text-3xl font-bold text-fogo">
            {bansList.length}
          </dd>
        </div>
      </div>

      {/* Eventos por tipo */}
      {Object.keys(statsData.byType ?? {}).length > 0 && (
        <section className="mb-8">
          <h2 className="text-xl font-bold text-ink mb-3">
            Eventos por tipo
          </h2>
          <ul className="grid gap-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6">
            {Object.entries(statsData.byType).map(([type, count]) => (
              <li key={type} className="card p-4 flex items-center justify-between rounded-lg">
                <span className="text-muted text-sm truncate">{type}</span>
                <span className="text-3xl font-bold text-ink">{count}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Estatísticas por hora */}
      <section className="mb-8">
        <div className="flex flex-col gap-4">
          <div className="flex items-end justify-between gap-2 min-h-[200px] border-b border-ink/20 pb-2">
            {[23, 22, 21, 20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map(
              (h) => {
                const count = hourlyStats[h] || 0;
                const height = Math.max((count / maxHourly) * 100, 10);
                const color = count > 0 ? (count > maxHourly / 2 ? "bg-fogo" : "bg-ink") : "bg-ink/20";
                return (
                  <div
                    key={h}
                    className="flex flex-col items-center gap-1"
                    title={`${h}:00 - ${count} evento(s)`}
                  >
                    <div
                      className={`w-8 rounded-t ${color}`}
                      style={{ height: `${height}%` }}
                    ></div>
                    <span className="text-[10px] text-muted">{h}</span>
                  </div>
                );
              }
            )}
          </div>
          <div className="flex items-center justify-between text-xs text-muted">
            {[23, 12, 0].map((h) => (
              <span key={h}>{h}:00</span>
            ))}
          </div>
        </div>
        <p className="text-xs text-muted mt-2">
          Cada barra representa 1 hora. Cores mais escuras = mais eventos.
          {maxHourly === 0 && (
            <span className="ml-2 text-fogo">
              (Sem eventos registrados nas últimas 24h)
            </span>
          )}
        </p>
      </section>

      {/* Tabela de eventos */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-xl font-bold text-ink">Últimos eventos</h2>
        </div>

        {events.length === 0 ? (
          <p className="text-xl text-muted text-center py-8">
            Nenhum evento de segurança registrado ainda.
          </p>
        ) : (
          <>
            <div className="overflow-hidden rounded-lg border border-ink/10">
              <table className="table w-full">
                <caption className="sr-only">Eventos de segurança</caption>
                <thead>
                  <tr>
                    <th scope="col" className="pb-2 text-muted text-left">
                      ID
                    </th>
                    <th scope="col" className="pb-2 text-muted text-left">
                      Data / Hora
                    </th>
                    <th scope="col" className="pb-2 text-muted text-left">
                      Tipo
                    </th>
                    <th scope="col" className="pb-2 text-muted text-left">
                      Caminho
                    </th>
                    <th scope="col" className="pb-2 text-muted text-center">
                      Severidade
                    </th>
                    <th scope="col" className="pb-2 text-muted text-left">
                      Descrição
                    </th>
                    <th scope="col" className="pb-2 text-muted text-center">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {events.slice(0, 50).map((e) => {
                    const meta = getMetadataKeys(e);
                    const mitigacao = getMitigacao(e.eventType);
                    return (
                      <tr
                        key={e.id}
                        className="border-b border-ink/5 hover:bg-ink/5 transition-colors"
                      >
                        <td className="py-2 text-xs font-mono text-muted">
                          {e.id?.slice(-8) ?? "—"}
                        </td>
                        <td className="py-2 text-xs text-muted font-mono">
                          {e.timestamp
                            ? new Date(e.timestamp).toLocaleString("pt-BR", {
                              timeZone: "America/Sao_Paulo",
                            })
                            : "—"}
                        </td>
                        <td className="py-2 text-xs text-muted">
                          {e.eventType}
                        </td>
                        <td className="py-2 text-xs text-muted font-mono truncate max-w-xs">
                          {e.path}
                        </td>
                        <td className="py-2 text-center">
                          <span
                            className={`badge ${SEVERITY_BADGE[e.severity] ?? "badge-low"} ${SEVERITY_COLOR[e.severity] ?? ""} text-xs`}
                          >
                            {e.severity}
                          </span>
                        </td>
                        <td className="py-2 text-xs text-muted truncate max-w-[200px]">
                          {e.description}
                        </td>
                        <td className="py-2 text-center">
                          <details className="text-xs">
                            <summary className="text-leaf hover:underline cursor-pointer">
                              Detalhes
                            </summary>
                            <div className="p-2 bg-ink/5 rounded border border-ink/10 mt-1">
                              <pre className="text-[9px] text-muted whitespace-pre-wrap">
                                {`ID: ${e.id}\nTipo: ${e.eventType}\nCaminho: ${e.path}\nDescrição: ${e.description}\nSeveridade: ${e.severity}\nTimestamp: ${e.timestamp}\n\nMetadata:\n${meta.map(([k, v]) => `  ${k}: ${v}`).join("\n")}\n\nMitigação:\n  O que fazer: ${mitigacao.texto}\n  Ação: ${mitigacao.acao}`}
                              </pre>
                            </div>
                          </details>
                          {(e.severity === "critical" ||
                            e.severity === "high") && (
                            <form
                              action={deleteSecurityEventAction}
                              className="flex items-center"
                            >
                              <input type="hidden" name="id" value={e.id} />
                              <button
                                type="submit"
                                className="text-xs text-fogo hover:underline"
                              >
                                Remover
                              </button>
                            </form>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-muted text-right">
              Mostrando os {Math.min(events.length, 50)} de {events.length} eventos.
            </p>
          </>
        )}
      </section>

      {/* IPs bloqueados */}
      {bansList.length > 0 && (
        <section className="mt-10">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="text-xl font-bold text-ink">
              IPs Bloqueados Temporariamente ({bansList.length})
            </h2>
          </div>
          <div className="overflow-hidden rounded-lg border border-ink/10">
            <table className="table w-full">
              <thead>
                <tr>
                  <th scope="col" className="pb-2 text-muted text-left">
                    IP
                  </th>
                  <th scope="col" className="pb-2 text-muted text-left">
                    Motivo
                  </th>
                  <th scope="col" className="pb-2 text-muted text-center">
                    Tentativas
                  </th>
                  <th scope="col" className="pb-2 text-muted text-center">
                    Tempo restante
                  </th>
                  <th scope="col" className="pb-2 text-muted text-center">
                    Ação
                  </th>
                </tr>
              </thead>
              <tbody>
                {bansList.map((ban) => {
                  const remainingSec = Math.ceil(ban.remainingMs / 1000);
                  return (
                    <tr key={ban.ip} className="border-b border-ink/5">
                      <td className="py-2 text-xs text-muted font-mono">
                        {ban.ip}
                      </td>
                      <td className="py-2 text-xs text-muted truncate max-w-xs">
                        {ban.reason}
                      </td>
                      <td className="py-2 text-xs text-muted font-mono text-center">
                        {ban.attempts}
                      </td>
                      <td className="py-2 text-xs text-muted text-center">
                        {remainingSec}s
                      </td>
                      <td className="py-2 text-center">
                        <form action={unbanIpAction} className="flex items-center">
                          <input type="hidden" name="ip" value={ban.ip} />
                          <button
                            type="submit"
                            className="text-xs text-leaf hover:underline"
                          >
                            Desbanir
                          </button>
                        </form>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Relatório de mitigação geral */}
      <section className="mt-10">
        <h2 className="text-xl font-bold text-ink mb-3">
          Relatório de Mitigação de Erros
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(MITIGACOES).map(([tipo, info]) => (
            <div key={tipo} className="card p-4 border-ink/10 rounded-lg">
              <h3 className="text-sm font-bold text-ink mb-2">{tipo}</h3>
              <p className="text-sm text-muted mb-3">{info.texto}</p>
              <div className="bg-ink/5 rounded p-2 text-[10px] text-muted">
                {info.acao}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
