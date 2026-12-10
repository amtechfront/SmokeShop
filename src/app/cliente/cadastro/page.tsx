"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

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
        setMsg({ tipo: "sucesso", texto: data.mensagem || "Conta criada com sucesso!" });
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
            <h1 className="text-2xl font-extrabold text-[#17110b]">Criar conta</h1>
            <p className="text-sm text-[#5b4a33] mt-2">Cadastre-se para gerenciar seus pedidos e dados</p>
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

          <form onSubmit={fazerCadastro} className="space-y-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-[#17110b]">Nome completo</label>
              <input
                type="text"
                name="nome"
                placeholder="João Silva"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
                className="w-full px-4 py-3 text-sm border-2 border-[#17110b] rounded-lg bg-[#f4e8c8] focus:border-[#2f9e4f] outline-none"
              />
            </div>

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
              <label className="text-sm font-bold text-[#17110b]">WhatsApp</label>
              <input
                type="tel"
                name="whatsapp"
                placeholder="(11) 99999-9999"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full px-4 py-3 text-sm border-2 border-[#17110b] rounded-lg bg-[#f4e8c8] focus:border-[#2f9e4f] outline-none"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-[#17110b]">Senha</label>
              <input
                type="password"
                name="senha"
                placeholder="Mínimo 6 caracteres"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
                className="w-full px-4 py-3 text-sm border-2 border-[#17110b] rounded-lg bg-[#f4e8c8] focus:border-[#2f9e4f] outline-none"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-[#17110b]">Confirmar senha</label>
              <input
                type="password"
                name="confirmarSenha"
                placeholder="Repita a senha"
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
                required
                className="w-full px-4 py-3 text-sm border-2 border-[#17110b] rounded-lg bg-[#f4e8c8] focus:border-[#2f9e4f] outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-[#17110b] bg-[#f2b705] border-3 border-[#17110b] border-radius-999px box-shadow-[4px_4px_0_#17110b] hover:bg-[#ffd23f] hover:shadow-[6px_6px_0_#17110b] hover:translate-[-2px_-2px] active:bg-[#d7352b] active:text-[#fff] active:shadow-[1px_1px_0_#17110b] active:translate-[2px_2px] transition-all duration-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Criando..." : "Criar conta"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[#5b4a33]">Já tem uma conta?</p>
            <Link
              href="/cliente/login"
              className="text-sm font-bold text-[#2f9e4f] hover:underline"
            >
              Fazer login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
