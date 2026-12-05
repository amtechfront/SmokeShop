import { redirect } from "next/navigation";
import { loginAction } from "@/app/admin/actions";
import { adminEnabled, isAdmin } from "@/lib/auth";

export const metadata = { title: "Painel - Tabacaria Roots" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  if (await isAdmin()) redirect("/admin");
  const { erro } = await searchParams;
  const enabled = adminEnabled();

  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6">
      <div className="hud p-8">
        <h1 className="font-display text-2xl font-extrabold text-terra-800 mb-2">Painel Tabacaria Roots</h1>
        <p className="mt-2 text-ink-muted">Área do administrador.</p>

        {!enabled && (
          <p role="alert" className="alert mt-6">
            O painel está desativado. Defina ADMIN_PASSWORD no arquivo .env.local e reinicie o servidor.
          </p>
        )}
        {erro === "senha" && <p role="alert" className="alert mt-6">Senha incorreta.</p>}

        <form action={loginAction} className="hud mt-6 space-y-4 p-6 border-0 bg-transparent">
          <div>
            <label htmlFor="senha" className="block text-sm font-semibold text-ink">Senha</label>
            <input id="senha" name="senha" type="password" required autoComplete="current-password" className="input mt-1" disabled={!enabled} />
          </div>
          <button type="submit" className="neon-btn w-full">Entrar</button>
        </form>
      </div>
    </div>
  );
}
