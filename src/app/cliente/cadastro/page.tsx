"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import "@/components/cliente/cliente-theme.css";

export default function ClienteCadastroPage() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);
  const router = useRouter();

  async function fazerCadastro(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);

    if (!nome || !email || !senha) {
      setMsg({ tipo: "erro", texto: "Preencha todos os campos obrigatórios" });
      setLoading(false);
      return;
    }

    if (senha.length < 6) {
      setMsg({ tipo: "erro", texto: "A senha deve ter pelo menos 6 caracteres" });
      setLoading(false);
      return;
    }

    if (senha !== confirmarSenha) {
      setMsg({ tipo: "erro", texto: "As senhas não coincidem" });
      setLoading(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email)) {
      setMsg({ tipo: "erro", texto: "Email inválido" });
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/cliente/cadastro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email, whatsapp, senha }),
      });

      const data = await res.json();

      if (res.ok) {
        setMsg({ tipo: "sucesso", texto: data.message || data.mensagem || "Conta criada com sucesso!" });
        setTimeout(() => {
          router.push("/cliente/login");
        }, 1500);
      } else {
        setMsg({ tipo: "erro", texto: data.error || "Erro ao criar conta" });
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
            <h1 className="cl-auth-title font-display">Criar conta</h1>
            <p className="text-sm text-[#5b4a33] mt-2">Cadastre-se para gerenciar seus pedidos e dados</p>
          </div>

          {msg && (
            <div
              className={`cl-alert ${msg.tipo === "sucesso" ? "cl-alert--ok" : "cl-alert--err"}`}
            >
              {msg.tipo === "sucesso" ? "✅" : "⚠️"}
              <span className="text-sm">{msg.texto}</span>
            </div>
          )}

          <form onSubmit={fazerCadastro} className="space-y-4">
            <div className="cl-field">
              <label className="cl-label">Nome completo</label>
              <input
                type="text"
                name="nome"
                placeholder="João Silva"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
                className="cl-input"
              />
            </div>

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
              <label className="cl-label">WhatsApp</label>
              <input
                type="tel"
                name="whatsapp"
                placeholder="(11) 99999-9999"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="cl-input"
              />
            </div>

            <div className="cl-field">
              <label className="cl-label">Senha</label>
              <input
                type="password"
                name="senha"
                placeholder="Mínimo 6 caracteres"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
                className="cl-input"
              />
            </div>

            <div className="cl-field">
              <label className="cl-label">Confirmar senha</label>
              <input
                type="password"
                name="confirmarSenha"
                placeholder="Repita a senha"
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
                required
                className="cl-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="cl-btn cl-btn-block"
            >
              {loading ? "Criando..." : "Criar conta"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[#5b4a33]">Já tem uma conta?</p>
            <Link
              href="/cliente/login"
              className="text-sm font-bold text-[#2f9e4f] underline underline-offset-4 hover:text-[#17110b]"
            >
              Fazer login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
