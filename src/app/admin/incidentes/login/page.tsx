import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { incidentAction } from "@/app/admin/incidentes/actions";
import { incidentViewerEnabled, isAuthorizedForIncidents } from "@/lib/security-log";
import { getStoreConfig } from "@/lib/store-config";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStoreConfig();
  return {
    title: `Incidentes - ${config.siteTitle}`,
  };
}

export default async function IncidentLoginPage({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const config = await getStoreConfig();
  if (await isAuthorizedForIncidents()) redirect("/admin/incidentes");
  const { erro } = await searchParams;
  const enabled = incidentViewerEnabled();

  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6">
      <h1 className="text-2xl font-extrabold">Relatórios de Incidentes</h1>
      <p className="mt-2 text-muted">Acesso restrito a relatórios de segurança.</p>
      {!enabled && (
        <p role="alert" className="alert mt-6">
          Relatórios desativados. Defina INCIDENT_VIEWER_SECRET no .env.local.
        </p>
      )}
      {erro === "senha" && <p role="alert" className="alert mt-6">Senha incorreta.</p>}
      {erro === "rate_limit" && <p role="alert" className="alert mt-6">Muitas tentativas. Aguarde 1 minuto.</p>}
      <form action={incidentAction} className="hud mt-6 space-y-4 p-6">
        <div>
          <label htmlFor="senha" className="font-semibold">Senha</label>
          <input id="senha" name="senha" type="password" required autoComplete="current-password" className="input mt-2" disabled={!enabled} />
        </div>
        <button type="submit" className="btn-primary w-full" disabled={!enabled}>Acessar Relatórios</button>
      </form>
    </div>
  );
}
