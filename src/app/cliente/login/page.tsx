"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import "@/components/cliente/cliente-theme.css";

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
        setMsg({ tipo: "sucesso", texto: data.message || data.mensagem || "Login realizado com sucesso!" });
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
      <div className="cl-root">
        <div className="cl-loading">
          <div className="cl-spinner" role="status" aria-label="Carregando" />
        </div>
      </div>
    );
  }

  return (
    <div className="cl-root">
      <div className="cl-auth">
        <div className="cl-card cl-card-pad cl-auth-card space-y-5">
          <div className="text-center">
            <h1 className="cl-auth-title font-display">Entrar</h1>
            <p className="text-sm text-[#5b4a33] mt-2">Acesse sua conta para gerenciar seus pedidos e dados</p>
          </div>

          {msg && (
            <div
              className={`cl-alert ${msg.tipo === "sucesso" ? "cl-alert--ok" : "cl-alert--err"}`}
            >
              {msg.tipo === "sucesso" ? "✅" : "⚠️"}
              <span className="text-sm">{msg.texto}</span>
            </div>
          )}

          <form onSubmit={fazerLogin} className="space-y-4">
            <div className="cl-field">
              <label className="cl-label">E-mail</label>
              <input
                type="email"
                name="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="cl-input"
              />
            </div>

            <div className="cl-field">
              <label className="cl-label">Senha</label>
              <input
                type="password"
                name="senha"
                placeholder="Sua senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
                className="cl-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="cl-btn cl-btn-block"
            >
              {loading ? "Entrando..." : "Entrar"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[#5b4a33]">Não tem uma conta?</p>
            <Link
              href="/cliente/cadastro"
              className="text-sm font-bold text-[#2f9e4f] underline underline-offset-4 hover:text-[#17110b]"
            >
              Criar conta
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
