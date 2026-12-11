"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

interface Pedido {
  id: string;
  code: string;
  status: string;
  totalCents: number;
  paidAt: string | null;
  channel: string;
  createdAt: string;
}

interface Ticket {
  id: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface Cliente {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
}

type Tab = "dados" | "pedidos" | "tickets" | "enderecos" | "favoritos" | "notificacoes" | "cupons";

export default function ClientePage() {
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [novoTicket, setNovoTicket] = useState<{ subject: string; message: string }>({ subject: "", message: "" });
  const [activeTab, setActiveTab] = useState<Tab>("dados");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);

  useEffect(() => {
    carregarCliente();
  }, []);

  async function carregarCliente() {
    try {
      const res = await fetch("/api/cliente/dados");
      if (res.status === 401) {
        window.location.href = "/cliente/login";
        return;
      }
      if (!res.ok) {
        setMsg({ tipo: "erro", texto: "Erro ao carregar seus dados. Tente novamente." });
        return;
      }
      const data = await res.json();
      setCliente(data.cliente);
      setPedidos(data.pedidos || []);
      setTickets(data.tickets || []);
    } catch (e) {
      console.error("Erro ao carregar cliente:", e);
      setMsg({ tipo: "erro", texto: "Erro ao carregar seus dados. Tente novamente." });
    } finally {
      setLoading(false);
    }
  }

  async function atualizarDados() {
    if (!cliente) return;
    const res = await fetch("/api/cliente/dados", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: cliente.name, whatsapp: cliente.whatsapp }),
    });
    if (res.ok) {
      setMsg({ tipo: "sucesso", texto: "Dados atualizados com sucesso!" });
      setTimeout(() => setMsg(null), 3000);
    } else {
      setMsg({ tipo: "erro", texto: "Erro ao atualizar dados." });
    }
  }

  async function criarTicket() {
    if (!novoTicket.subject || !novoTicket.message) {
      setMsg({ tipo: "erro", texto: "Preencha assunto e mensagem." });
      return;
    }
    const res = await fetch("/api/cliente/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(novoTicket),
    });
    if (res.ok) {
      const data = await res.json();
      setNovoTicket({ subject: "", message: "" });
      setMsg({ tipo: "sucesso", texto: "Ticket criado com sucesso!" });
      setTimeout(() => setMsg(null), 3000);
      const res2 = await fetch("/api/cliente/tickets");
      const data2 = await res2.json();
      setTickets(data2.tickets || []);
    } else {
      setMsg({ tipo: "erro", texto: "Erro ao criar ticket." });
    }
  }

  async function fazerLogout() {
    await fetch("/api/cliente/logout", { method: "POST" });
    window.location.href = "/cliente/login";
  }

  const tabs: { id: Tab; icon: string; label: string }[] = [
    { id: "dados", icon: "👤", label: "Meus Dados" },
    { id: "pedidos", icon: "📦", label: "Meus Pedidos" },
    { id: "tickets", icon: "🎫", label: "Meus Tickets" },
    { id: "enderecos", icon: "📍", label: "Endereços" },
    { id: "favoritos", icon: "⭐", label: "Favoritos" },
    { id: "notificacoes", icon: "🔔", label: "Notificações" },
    { id: "cupons", icon: "🎟️", label: "Cupons" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f4e8c8]">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-[#17110b]"></div>
          <span className="text-lg font-bold text-[#17110b]">Carregando sua área...</span>
        </div>
      </div>
    );
  }

  if (!cliente) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f4e8c8]">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-[#17110b] mb-2">Acessando…</h1>
          <p className="text-lg text-[#5b4a33]">Redirecionando para sua área do cliente</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4e8c8] text-[#17110b]">
      <a href="#main-content" className="skip-link">
        Pular para o conteúdo principal
      </a>

      <header className="bg-[#17110b] text-[#f4e8c8] px-6 py-4 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="font-display text-2xl font-extrabold">S</span>
              <span className="font-display text-2xl font-extrabold text-[#f2b705]">S</span>
            </Link>
            <span className="font-display text-xl font-bold text-[#f2b705] hidden sm:inline">
              Minha Conta
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold hidden sm:block">Bem-vindo, {cliente.name}</span>
            <button
              onClick={fazerLogout}
              className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-[#17110b] bg-[#f2b705] border-3 border-[#17110b] border-radius-999px box-shadow-[4px_4px_0_#17110b] hover:bg-[#ffd23f] hover:shadow-[6px_6px_0_#17110b] hover:translate-[-2px_-2px] active:bg-[#d7352b] active:text-[#fff] active:shadow-[1px_1px_0_#17110b] active:translate-[2px_2px] transition-all duration-100"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto" id="main-content">
        {msg && (
          <div className={`mx-6 mt-4 px-4 py-3 rounded-xl flex items-center gap-3 ${
            msg.tipo === "sucesso"
              ? "bg-[#2f9e4f]/20 border border-[#2f9e4f]/40 text-[#2f9e4f]"
              : "bg-[#d7352b]/20 border border-[#d7352b]/40 text-[#d7352b]"
          }`}>
            <span className="text-lg">{msg.tipo === "sucesso" ? "✅" : "⚠️"}</span>
            <span className="text-sm font-medium">{msg.texto}</span>
          </div>
        )}

        <div className="mt-6 flex flex-col lg:flex-row gap-6">
          <aside className="hidden lg:flex lg:w-72 flex-col">
            <div className="bg-[#2f9e4f] p-5 border-3 border-[#17110b] border-radius-999px box-shadow-[4px_4px_0_#17110b] mb-5">
              <div className="flex items-center gap-2">
                <span className="font-display text-2xl font-extrabold">S</span>
                <span className="font-display text-2xl font-extrabold text-[#f2b705]">S</span>
              </div>
              <p className="text-xs font-bold mt-2 text-[#f4e8c8]/90">Sua Área</p>
            </div>

            <nav className="flex-1 flex flex-col gap-1">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm font-bold rounded-xl transition-all duration-150 ${
                    activeTab === t.id
                      ? "bg-[#f2b705] text-[#17110b] border-2 border-[#17110b] box-shadow-[3px_3px_0_#17110b]"
                      : "text-[#f4e8c8] hover:bg-[#17110b]/20 hover:text-[#f2b705] hover:translate-x-[4px] border-transparent"
                  }`}
                >
                  <span className="text-lg">{t.icon}</span>
                  <span>{t.label}</span>
                </button>
              ))}
            </nav>

            <div className="mt-auto pt-5 border-t border-[#d7352b]/30">
              <button
                onClick={fazerLogout}
                className="w-full flex items-center gap-3 px-5 py-3.5 text-xs font-bold text-[#17110b] bg-[#f2b705] border-3 border-[#17110b] border-radius-999px box-shadow-[3px_3px_0_#17110b] hover:bg-[#ffd23f] hover:shadow-[4px_4px_0_#17110b] hover:translate-[-2px_-2px] active:bg-[#d7352b] active:text-[#fff] active:shadow-[1px_1px_0_#17110b] active:translate-[2px_2px] transition-all duration-100"
              >
                🚪 Sair da conta
              </button>
            </div>
          </aside>

          <main className="flex-1">
            <header className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-extrabold text-[#17110b] tracking-tight">
                  {tabs.find((t) => t.id === activeTab)?.label}
                </h1>
                <p className="text-sm text-[#5b4a33] mt-1">
                  Gerencie suas informações na área do cliente.
                </p>
              </div>
            </header>

            {activeTab === "dados" && (
              <section>
                <div className="bg-[#fff8e6] border-3 border-[#17110b] border-radius-999px box-shadow-[6px_6px_0_#17110b] p-6 max-w-md">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-full bg-[#17110b] text-[#f4e8c8] flex items-center justify-center text-2xl font-bold shadow-[4px_4px_0_#17110b]">
                      {cliente.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-[#17110b]">{cliente.name}</h2>
                      <p className="text-sm text-[#5b4a33]">{cliente.email}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-[#f4e8c8] rounded-xl border-2 border-[#17110b]/20">
                      <div>
                        <p className="text-sm text-[#5b4a33] font-medium">WhatsApp</p>
                        <p className="text-sm font-mono text-[#17110b]">{cliente.whatsapp || "Não informado"}</p>
                      </div>
                      <input
                        type="tel"
                        value={cliente.whatsapp}
                        onChange={(e) => setCliente({ ...cliente, whatsapp: e.target.value })}
                        placeholder="(11) 99999-9999"
                        className="w-full px-3 py-2 text-sm border-2 border-[#17110b] rounded-lg bg-[#fffdf4] focus:border-[#2f9e4f] outline-none"
                      />
                    </div>
                    <div className="flex items-center justify-between p-4 bg-[#f4e8c8] rounded-xl border-2 border-[#17110b]/20">
                      <div>
                        <p className="text-sm text-[#5b4a33] font-medium">E-mail</p>
                        <p className="text-sm font-mono text-[#17110b]">{cliente.email}</p>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={atualizarDados}
                    className="mt-8 w-full flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-bold text-[#17110b] bg-[#f2b705] border-3 border-[#17110b] border-radius-999px box-shadow-[4px_4px_0_#17110b] hover:bg-[#ffd23f] hover:shadow-[6px_6px_0_#17110b] hover:translate-[-2px_-2px] active:bg-[#d7352b] active:text-[#fff] active:shadow-[1px_1px_0_#17110b] active:translate-[2px_2px] transition-all duration-100"
                  >
                    💾 Salvar alterações
                  </button>
                </div>
              </section>
            )}

            {activeTab === "pedidos" && (
              <section>
                <h2 className="text-2xl font-extrabold text-[#17110b] mb-6 flex items-center gap-2">
                  📦 Meus Pedidos
                </h2>
                {pedidos.length === 0 ? (
                  <div className="bg-[#fff8e6] border-3 border-[#17110b] border-radius-999px box-shadow-[6px_6px_0_#17110b] p-8 text-center max-w-md mx-auto">
                    <span className="text-5xl mb-3 block">📦</span>
                    <h3 className="text-xl font-bold text-[#17110b] mb-2">Nenhum pedido ainda</h3>
                    <p className="text-[#5b4a33] text-sm">
                      Seus pedidos aparecerão aqui após a confirmação de pagamento.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pedidos.map((p) => (
                      <div
                        key={p.id}
                        className="bg-[#fff8e6] border-3 border-[#17110b] border-radius-999px box-shadow-[4px_4px_0_#17110b] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-[8px_8px_0_#17110b] hover:translate-[-2px_-2px] transition-all duration-150"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl font-bold text-[#17110b]">{p.code}</span>
                          <span
                            className={`text-xs font-bold px-3 py-1 rounded-full ${
                              p.status === "aguardando_pagamento"
                                ? "bg-[#f2b705]/30 text-[#17110b] border border-[#17110b]/30"
                                : p.status === "pagamento_confirmado"
                                ? "bg-[#2f9e4f]/30 text-[#2f9e4f] border border-[#2f9e4f]/30"
                                : p.status === "enviado"
                                ? "bg-[#17110b]/30 text-[#17110b] border border-[#17110b]/30"
                                : p.status === "cancelado"
                                ? "bg-[#d7352b]/30 text-[#d7352b] border border-[#d7352b]/30"
                                : "bg-[#5b4a33]/30 text-[#5b4a33] border border-[#5b4a33]/30"
                            }`}
                          >
                            {p.status.replace("_", " ").toUpperCase()}
                          </span>
                        </div>
                        <div className="flex items-center justify-between w-full md:w-auto gap-4">
                          <div>
                            <p className="text-xs text-[#5b4a33] uppercase tracking-wider">
                              {new Date(p.createdAt).toLocaleDateString("pt-BR")}
                            </p>
                            <p className="text-lg font-bold text-[#17110b]">
                              R$ {(p.totalCents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                            </p>
                          </div>
                          <span className="text-xs text-[#5b4a33] font-medium uppercase">{p.channel}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {activeTab === "tickets" && (
              <section className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#17110b] mb-1 flex items-center gap-2">
                      🎫 Meus Tickets
                    </h2>
                    <p className="text-sm text-[#5b4a33]">Envie dúvidas, reclamações ou sugestões.</p>
                  </div>
                </div>

                <div className="bg-[#fff8e6] border-3 border-[#17110b] border-radius-999px box-shadow-[6px_6px_0_#17110b] p-6">
                  <form onSubmit={criarTicket} className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-[#17110b] mb-1">Assunto</label>
                      <input
                        type="text"
                        placeholder="Ex: Problema com o meu pedido"
                        value={novoTicket.subject}
                        onChange={(e) => setNovoTicket({ ...novoTicket, subject: e.target.value })}
                        className="w-full px-4 py-3 text-sm border-3 border-[#17110b] rounded-xl bg-[#fffdf4] focus:border-[#2f9e4f] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[#17110b] mb-1">Sua mensagem</label>
                      <textarea
                        placeholder="Conte o que aconteceu…"
                        value={novoTicket.message}
                        onChange={(e) => setNovoTicket({ ...novoTicket, message: e.target.value })}
                        rows={4}
                        className="w-full px-4 py-3 text-sm border-3 border-[#17110b] rounded-xl bg-[#fffdf4] focus:border-[#2f9e4f] outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-bold text-[#17110b] bg-[#f2b705] border-3 border-[#17110b] border-radius-999px box-shadow-[4px_4px_0_#17110b] hover:bg-[#ffd23f] hover:shadow-[6px_6px_0_#17110b] hover:translate-[-2px_-2px] active:bg-[#d7352b] active:text-[#fff] active:shadow-[1px_1px_0_#17110b] active:translate-[2px_2px] transition-all duration-100"
                    >
                      📤 Enviar Ticket
                    </button>
                  </form>
                </div>

                <h3 className="text-xl font-bold text-[#17110b] mt-8 mb-4">
                  📋 Seus Tickets
                </h3>
                {tickets.length === 0 ? (
                  <div className="bg-[#f4e8c8] border-2 border-[#17110b]/20 border-radius-999px p-8 text-center">
                    <span className="text-4xl mb-3 block">🎫</span>
                    <p className="text-[#5b4a33] text-sm">Nenhum ticket ainda.</p>
                    <p className="text-xs text-[#5b4a33] mt-1">Envie sua primeira mensagem acima.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {tickets.map((t) => (
                      <div
                        key={t.id}
                        className="bg-[#fff8e6] border-3 border-[#17110b] border-radius-999px box-shadow-[4px_4px_0_#17110b] p-5 flex flex-col gap-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="font-bold text-lg text-[#17110b]">{t.subject}</span>
                            <span
                              className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                                t.status === "aberto"
                                  ? "bg-[#2f9e4f]/30 text-[#2f9e4f] border border-[#2f9e4f]/30"
                                  : t.status === "respondido"
                                  ? "bg-[#17110b]/30 text-[#17110b] border border-[#17110b]/30"
                                  : t.status === "fechado"
                                  ? "bg-[#d7352b]/30 text-[#d7352b] border border-[#d7352b]/30"
                                  : "bg-[#5b4a33]/30 text-[#5b4a33] border border-[#5b4a33]/30"
                              }`}
                            >
                              {t.status.toUpperCase()}
                            </span>
                          </div>
                          <span className="text-xs text-[#5b4a33] font-mono">
                            {new Date(t.created_at).toLocaleDateString("pt-BR")}
                          </span>
                        </div>
                        <p className="text-sm text-[#5b4a33] leading-relaxed">{t.message}</p>
                        <div className="flex justify-between items-center pt-3 border-t border-[#17110b]/20">
                          <span className="text-xs text-[#5b4a33] font-mono">
                            Criado: {new Date(t.created_at).toLocaleDateString("pt-BR")}
                          </span>
                          <span className="text-xs text-[#5b4a33] font-mono">
                            Atualizado: {new Date(t.updated_at).toLocaleDateString("pt-BR")}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {["enderecos", "favoritos", "notificacoes", "cupons"].includes(activeTab) && (
              <section>
                <div className="bg-[#fff8e6] border-3 border-[#17110b] border-radius-999px box-shadow-[6px_6px_0_#17110b] p-10 text-center max-w-md mx-auto">
                  <span className="text-5xl mb-4 block">
                    {activeTab === "enderecos" ? "📍" : activeTab === "favoritos" ? "⭐" : activeTab === "notificacoes" ? "🔔" : "🎟️"}
                  </span>
                  <h3 className="text-xl font-bold text-[#17110b] mb-2">{tabs.find((t) => t.id === activeTab)?.label}</h3>
                  <p className="text-[#5b4a33] text-sm">
                    Esta seção estará disponível em breve. Enquanto isso, explore seus dados, pedidos e tickets acima.
                  </p>
                </div>
              </section>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
