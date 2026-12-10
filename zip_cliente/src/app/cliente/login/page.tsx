"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ClienteLoginPage() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);
  const router = useRouter();

  async function fazerLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);

    try {
      const res = await fetch("/api/cliente/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });

      const data = await res.json();

      if (res.ok) {
        setMsg({ tipo: "sucesso", texto: data.mensagem || "Login realizado com sucesso!" });
        setTimeout(() => {
          router.push("/cliente");
        }, 1000);
      } else {
        setMsg({ tipo: "erro", texto: data.error || "Erro ao fazer login" });
        setLoading(false);
      }
    } catch (err) {
      setMsg({ tipo: "erro", texto: "Erro interno do servidor" });
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f4e8c8]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2f9e4f]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4e8c8] text-[#17110b]">
      <header className="bg-[#17110b] text-[#f4e8c8] px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-display text-xl font-extrabold">S</span>
          <span className="font-display text-xl font-extrabold text-[#f2b705]">S</span>
        </Link>
        <Link href="/" className="text-xs font-bold underline underline-offset-4">
          Voltar para a loja
        </Link>
      </header>

      <div className="mx-auto flex min-h-[calc(100vh-112px)] max-w-md flex-col items-center justify-center px-6 py-8">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <h1 className="text-2xl font-extrabold text-[#17110b]">Entrar</h1>
            <p className="text-sm text-[#5b4a33] mt-2">Acesse sua conta para gerenciar seus pedidos e dados</p>
          </div>

          {msg && (
            <div
              className={`p-3 rounded-md flex items-center gap-2 mb-4 ${
                msg.tipo === "sucesso"
                  ? "bg-[#2f9e4f]/20 border border-[#2f9e4f]/40 text-[#2f9e4f]"
                  : "bg-[#d7352b]/20 border border-[#d7352b]/40 text-[#d7352b]"
              }`}
            >
              {msg.tipo === "sucesso" ? "✅" : "⚠️"}
              <span className="text-sm">{msg.texto}</span>
            </div>
          )}

          <form onSubmit={fazerLogin} className="space-y-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-[#17110b]">E-mail</label>
              <input
                type="email"
                name="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 text-sm border-2 border-[#17110b] rounded-lg bg-[#f4e8c8] focus:border-[#2f9e4f] outline-none"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-[#17110b]">Senha</label>
              <input
                type="password"
                name="senha"
                placeholder="Sua senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
                className="w-full px-4 py-3 text-sm border-2 border-[#17110b] rounded-lg bg-[#f4e8c8] focus:border-[#2f9e4f] outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-[#17110b] bg-[#f2b705] border-3 border-[#17110b] border-radius-999px box-shadow-[4px_4px_0_#17110b] hover:bg-[#ffd23f] hover:shadow-[6px_6px_0_#17110b] hover:translate-[-2px_-2px] active:bg-[#d7352b] active:text-[#fff] active:shadow-[1px_1px_0_#17110b] active:translate-[2px_2px] transition-all duration-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Entrando..." : "Entrar"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[#5b4a33]">Não tem uma conta?</p>
            <Link
              href="/cliente/cadastro"
              className="text-sm font-bold text-[#2f9e4f] hover:underline"
            >
              Criar conta
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
