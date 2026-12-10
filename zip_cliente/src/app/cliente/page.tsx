"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { endClientSession } from "@/lib/auth-client";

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

export default function ClientePage() {
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [novoTicket, setNovoTicket] = useState<{ subject: string; message: string }>({ subject: "", message: "" });
  const [activeTab, setActiveTab] = useState<"dados" | "pedidos" | "tickets">("dados");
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
      // Recarregar tickets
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f4e8c8]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2f9e4f]"></div>
      </div>
    );
  }

  if (!cliente) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f4e8c8]">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-[#17110b]">Acessando...</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4e8c8] text-[#17110b]">
      {/* Header superior */}
      <header className="bg-[#17110b] text-[#f4e8c8] px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-display text-xl font-extrabold">S</span>
          <span className="font-display text-xl font-extrabold text-[#f2b705]">S</span>
        </Link>
        <div className="flex items-center gap-4">
          <span className="text-sm">Bem-vindo, {cliente.name}</span>
          <button
            onClick={fazerLogout}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-[#17110b] bg-[#f2b705] border-b-3 border-[#17110b] rounded-md hover:bg-[#d7352b] hover:text-[#fff] transition-colors"
          >
            Sair
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Menu lateral */}
        <nav className="w-64 bg-[#2f9e4f] text-[#f4e8c8] hidden md:flex flex-col border-r border-[#d7352b]/30">
          <div className="p-6 border-b border-[#d7352b]/30 flex items-center gap-3">
            <span className="text-2xl font-bold">S</span>
            <span className="text-lg font-bold text-[#f2b705]">S</span>
          </div>
          <div className="flex-1 flex flex-col gap-1 p-4">
            <NavButton tab="dados" icon="👤" label="Meus Dados" active={activeTab === "dados"} onClick={() => setActiveTab("dados")} />
            <NavButton tab="pedidos" icon="📦" label="Meus Pedidos" active={activeTab === "pedidos"} onClick={() => setActiveTab("pedidos")} />
            <NavButton tab="tickets" icon="🎫" label="Meus Tickets" active={activeTab === "tickets"} onClick={() => setActiveTab("tickets")} />
          </div>
          <div className="p-4 border-t border-[#d7352b]/30">
            <button
              onClick={fazerLogout}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-[#17110b] bg-[#f2b705] border-b-3 border-[#17110b] rounded-md hover:bg-[#d7352b] transition-colors"
            >
              Sair da conta
            </button>
          </div>
        </nav>

        {/* Conteúdo principal */}
        <main className="flex-1 p-6 md:p-8">
          {msg && (
            <div
              className={`p-4 rounded-md mb-6 flex items-center gap-3 ${
                msg.tipo === "sucesso"
                  ? "bg-[#2f9e4f]/20 border border-[#2f9e4f]/40 text-[#2f9e4f]"
                  : "bg-[#d7352b]/20 border border-[#d7352b]/40 text-[#d7352b]"
              }`}
            >
              {msg.tipo === "sucesso" ? "✅" : "⚠️"}
              <span className="text-sm font-medium">{msg.texto}</span>
            </div>
          )}

          {activeTab === "dados" && (
            <section>
              <h2 className="text-2xl font-extrabold mb-6 flex items-center gap-2">
                👤 Meus Dados
              </h2>
              <div className="bg-[#fff8e6] border-2 border-[#17110b] rounded-xl p-6 max-w-md">
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-10 h-10 rounded-full bg-[#17110b] text-[#f4e8c8] flex items-center justify-center text-lg font-bold">
                    {cliente.name.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <h3 className="font-bold text-lg">{cliente.name}</h3>
                    <p className="text-sm text-[#5b4a33]">{cliente.email}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-[#f4e8c8] rounded-lg border border-[#17110b]/20">
                    <span className="text-sm text-[#5b4a33]">WhatsApp</span>
                    <input
                      type="text"
                      value={cliente.whatsapp}
                      onChange={(e) =>
                        setCliente({ ...cliente, whatsapp: e.target.value })
                      }
                      className="text-sm font-mono text-[#17110b] bg-transparent border-none focus:ring-0 w-full"
                    />
                  </div>
                  <div className="flex justify-between items-center p-3 bg-[#f4e8c8] rounded-lg border border-[#17110b]/20">
                    <span className="text-sm text-[#5b4a33]">E-mail</span>
                    <span className="text-sm font-mono text-[#17110b]">{cliente.email}</span>
                  </div>
                </div>
                <button
                  onClick={atualizarDados}
                  className="mt-6 w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold text-[#17110b] bg-[#f2b705] border-b-3 border-[#17110b] rounded-md hover:bg-[#d7352b] hover:text-[#fff] transition-colors"
                >
                  Salvar alterações
                </button>
              </div>
            </section>
          )}

          {activeTab === "pedidos" && (
            <section>
              <h2 className="text-2xl font-extrabold mb-6 flex items-center gap-2">
                📦 Meus Pedidos
              </h2>
              {pedidos.length === 0 ? (
                <div className="text-center py-12">
                  <span className="text-4xl mb-2 block">📦</span>
                  <p className="text-lg text-[#5b4a33]">Nenhum pedido encontrado.</p>
                  <p className="text-sm text-[#5b4a33] mt-2">Seus pedidos aparecerão aqui após a confirmação de pagamento.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pedidos.map((p) => (
                    <div key={p.id} className="bg-[#fff8e6] border-2 border-[#17110b] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-lg">{p.code}</span>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                            p.status === "aguardando_pagamento"
                              ? "bg-[#f2b705]/30 text-[#17110b]"
                              : p.status === "pagamento_confirmado"
                              ? "bg-[#2f9e4f]/30 text-[#2f9e4f]"
                              : p.status === "enviado"
                              ? "bg-[#17110b]/30 text-[#17110b]"
                              : p.status === "cancelado"
                              ? "bg-[#d7352b]/30 text-[#d7352b]"
                              : "bg-[#5b4a33]/30 text-[#5b4a33]"
                          }`}>
                            {p.status.replace("_", " ").toUpperCase()}
                          </span>
                        </div>
                        <p className="text-sm text-[#5b4a33] mt-1">
                          {new Date(p.createdAt).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                      <div className="flex flex-col md:flex-row items-end justify-end gap-3">
                        <span className="font-bold text-lg">R$ {(p.totalCents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
                        <p className="text-xs text-[#5b4a33]">{p.channel}</p>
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
                <h2 className="text-2xl font-extrabold">🎫 Meus Tickets</h2>
                <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
                  <input
                    type="text"
                    placeholder="Assunto"
                    value={novoTicket.subject}
                    onChange={(e) => setNovoTicket({ ...novoTicket, subject: e.target.value })}
                    className="flex-1 px-4 py-2 text-sm border-2 border-[#17110b] rounded-lg bg-[#fff8e6] focus:border-[#2f9e4f] outline-none"
                  />
                  <textarea
                    placeholder="Sua mensagem..."
                    value={novoTicket.message}
                    onChange={(e) => setNovoTicket({ ...novoTicket, message: e.target.value })}
                    rows={3}
                    className="flex-1 px-4 py-2 text-sm border-2 border-[#17110b] rounded-lg bg-[#fff8e6] focus:border-[#2f9e4f] outline-none"
                  />
                  <button
                    onClick={criarTicket}
                    className="px-6 py-2 text-sm font-bold text-[#17110b] bg-[#f2b705] border-b-3 border-[#17110b] rounded-md hover:bg-[#d7352b] hover:text-[#fff] transition-colors"
                  >
                    Enviar Ticket
                  </button>
                </div>
              </div>

              {tickets.length === 0 ? (
                <div className="text-center py-12">
                  <span className="text-4xl mb-2 block">🎫</span>
                  <p className="text-lg text-[#5b4a33]">Nenhum ticket ainda.</p>
                  <p className="text-sm text-[#5b4a33] mt-2">Envie sua primeira mensagem acima.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {tickets.map((t) => (
                    <div key={t.id} className="bg-[#fff8e6] border-2 border-[#17110b] rounded-xl p-4 flex flex-col gap-2">
                      <div className="flex justify-between items-start">
                        <span className="font-bold text-lg">{t.subject}</span>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          t.status === "aberto"
                            ? "bg-[#2f9e4f]/30 text-[#2f9e4f]"
                            : t.status === "respondido"
                            ? "bg-[#17110b]/30 text-[#17110b]"
                            : t.status === "fechado"
                            ? "bg-[#d7352b]/30 text-[#d7352b]"
                            : "bg-[#5b4a33]/30 text-[#5b4a33]"
                        }`}>
                          {t.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-sm text-[#5b4a33]">{t.message}</p>
                      <div className="flex justify-between items-center pt-2 border-t border-[#17110b]/20">
                        <span className="text-xs text-[#5b4a33] font-mono">
                          {new Date(t.created_at).toLocaleDateString("pt-BR")}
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
        </main>
      </div>
    </div>
  );
}

function NavButton({
  tab,
  icon,
  label,
  active,
  onClick,
}: {
  tab: "dados" | "pedidos" | "tickets";
  icon: string;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-md transition-colors ${
        active
          ? "bg-[#f2b705] text-[#17110b] border-b-3 border-[#17110b]"
          : "text-[#f4e8c8] hover:bg-[#17110b]/20"
      }`}
    >
      <span>{icon}</span>
      <span>{label}</span>
    </button>
  );
}
