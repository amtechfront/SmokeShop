import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { logSecurityEvent } from "@/lib/security-log";

export const dynamic = "force-dynamic";

export default async function HoneypotAdmin() {
  await requireAdmin();

  await logSecurityEvent({
    eventType: "honeypot_access",
    path: "/admin/honeypot",
    description: "Acesso a pagina honeypot de admin detectado",
    severity: "medium",
  });

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <h1 className="text-2xl font-extrabold text-terra-800">Sistema de Segurança</h1>
      <p className="mt-2 text-muted">
        Esta área é monitorada. Todos os acessos são registrados.
      </p>
      <div className="mt-6 p-4 border border-terra-200 bg-terra-100 rounded">
        <h2 className="font-semibold text-terra-800">Honeypot Ativo</h2>
        <p className="text-sm text-terra-700 mt-2">
          Esta página não contém dados reais. Ela existe para detectar
          tentativas de acesso não autorizado ao painel administrativo.
        </p>
      </div>
      <div className="mt-6">
        <a href="/admin" className="btn-primary">Voltar ao Painel</a>
      </div>
    </div>
  );
}
