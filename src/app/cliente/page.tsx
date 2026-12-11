"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import ClienteShell, { type ClienteTab } from "@/components/cliente/ClienteShell";

interface Pedido {
  id: string;
  code: string;
  status: string;
  totalCents: number;
  paidAt: string | null;
  channel: string;
  createdAt: string;
}

interface TicketReply {
  id: string;
  author: "admin" | "cliente";
  message: string;
  created_at: string;
}

interface Ticket {
  id: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
  updated_at: string;
  replies?: TicketReply[];
}

interface Cliente {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
}

type Aba = "dados" | "pedidos" | "tickets";

const ABAS: Aba[] = ["dados", "pedidos", "tickets"];

function abaDoHash(): Aba {
  const h = typeof window !== "undefined" ? window.location.hash.replace("#", "") : "";
  return (ABAS as string[]).includes(h) ? (h as Aba) : "dados";
}

function statusPedido(status: string): { texto: string; badge: string; faixa: string } {
  switch (status) {
    case "aguardando_pagamento":
      return { texto: "Aguardando pagamento", badge: "cl-badge--wait", faixa: "cl-order--wait" };
    case "pagamento_confirmado":
      return { texto: "Pago", badge: "cl-badge--ok", faixa: "cl-order--ok" };
    case "enviado":
      return { texto: "A caminho", badge: "cl-badge--dark", faixa: "cl-order--dark" };
    case "cancelado":
      return { texto: "Cancelado", badge: "cl-badge--off", faixa: "cl-order--off" };
    default:
      return { texto: status.replace(/_/g, " "), badge: "", faixa: "cl-order--dark" };
  }
}

function statusTicket(status: string): { texto: string; badge: string } {
  switch (status) {
    case "aberto":
      return { texto: "Aberto", badge: "cl-badge--wait" };
    case "respondido":
      return { texto: "Respondido", badge: "cl-badge--ok" };
    case "fechado":
      return { texto: "Fechado", badge: "cl-badge--dark" };
    default:
      return { texto: status, badge: "" };
  }
}

function dinheiro(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function ClientePage() {
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [novoTicket, setNovoTicket] = useState({ subject: "", message: "" });
  const [respostas, setRespostas] = useState<Record<string, string>>({});
  const [enviandoResposta, setEnviandoResposta] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Aba>("dados");
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [msg, setMsg] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);

  useEffect(() => {
    setActiveTab(abaDoHash());
    const onHash = () => setActiveTab(abaDoHash());
    window.addEventListener("hashchange", onHash);
    carregarCliente();
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  function trocarAba(tab: ClienteTab) {
    if (!(ABAS as string[]).includes(tab)) return;
    setActiveTab(tab as Aba);
    setMsg(null);
    window.history.replaceState(null, "", `/cliente#${tab}`);
  }

  async function carregarCliente() {
    try {
      const res = await fetch("/api/cliente/dados");
      if (res.status === 401) {
        window.location.href = "/cliente/login";
        return;
      }
      if (!res.ok) {
        setMsg({ tipo: "erro", texto: "Não deu pra carregar seus dados agora. Tenta de novo daqui a pouco." });
        return;
      }
      const data = await res.json();
      setCliente(data.cliente);
      setPedidos(data.pedidos || []);
      setTickets(data.tickets || []);
    } catch (e) {
      console.error("Erro ao carregar cliente:", e);
      setMsg({ tipo: "erro", texto: "Não deu pra carregar seus dados agora. Tenta de novo daqui a pouco." });
    } finally {
      setLoading(false);
    }
  }

  async function atualizarDados() {
    if (!cliente) return;
    setSalvando(true);
    try {
      const res = await fetch("/api/cliente/dados", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cliente.name, whatsapp: cliente.whatsapp }),
      });
      if (res.ok) {
        setMsg({ tipo: "sucesso", texto: "Pronto, seus dados foram salvos." });
        setTimeout(() => setMsg(null), 3000);
      } else {
        setMsg({ tipo: "erro", texto: "Não consegui salvar. Confere o nome e tenta de novo." });
      }
    } finally {
      setSalvando(false);
    }
  }

  async function criarTicket() {
    if (!novoTicket.subject.trim() || !novoTicket.message.trim()) {
      setMsg({ tipo: "erro", texto: "Preenche o assunto e a mensagem pra gente poder te ajudar." });
      return;
    }
    const res = await fetch("/api/cliente/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(novoTicket),
    });
    if (res.ok) {
      setNovoTicket({ subject: "", message: "" });
      setMsg({ tipo: "sucesso", texto: "Ticket enviado! Em breve a gente responde." });
      setTimeout(() => setMsg(null), 3000);
      const res2 = await fetch("/api/cliente/tickets");
      if (res2.ok) {
        const data2 = await res2.json();
        setTickets(data2.tickets || []);
      }
    } else {
      setMsg({ tipo: "erro", texto: "Não consegui enviar o ticket. Tenta de novo." });
    }
  }

  async function responderTicket(ticketId: string) {
    const texto = (respostas[ticketId] ?? "").trim();
    if (!texto) {
      setMsg({ tipo: "erro", texto: "Escreve a sua resposta antes de enviar." });
      return;
    }
    setEnviandoResposta(ticketId);
    try {
      const res = await fetch(`/api/cliente/tickets/${ticketId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: texto }),
      });
      if (res.ok) {
        setRespostas((r) => ({ ...r, [ticketId]: "" }));
        setMsg({ tipo: "sucesso", texto: "Resposta enviada!" });
        setTimeout(() => setMsg(null), 3000);
        const res2 = await fetch("/api/cliente/tickets");
        if (res2.ok) {
          const data2 = await res2.json();
          setTickets(data2.tickets || []);
        }
      } else {
        const data = await res.json().catch(() => ({}));
        setMsg({ tipo: "erro", texto: data.error || "Não consegui enviar a resposta. Tenta de novo." });
      }
    } finally {
      setEnviandoResposta(null);
    }
  }

  async function fazerLogout() {
    await fetch("/api/cliente/logout", { method: "POST" });
    window.location.href = "/cliente/login";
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

  if (!cliente) {
    return (
      <div className="cl-root">
        <div className="cl-auth">
          <div className="cl-card cl-card-pad cl-auth-card" style={{ textAlign: "center" }}>
            <h1 className="cl-auth-title font-display">Eita!</h1>
            <p style={{ margin: "0.8rem 0 1.2rem" }}>
              {msg?.texto ?? "Não consegui abrir a sua conta."}
            </p>
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
              <button type="button" className="cl-btn" onClick={() => window.location.reload()}>
                Tentar de novo
              </button>
              <Link href="/cliente/login" className="cl-btn" style={{ background: "var(--cl-cream)" }}>
                Ir para o login
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ClienteShell active={activeTab} nome={cliente.name} onSelect={trocarAba} onLogout={fazerLogout}>
      {msg && (
        <div className={`cl-alert ${msg.tipo === "sucesso" ? "cl-alert--ok" : "cl-alert--err"}`} role="status">
          <span aria-hidden="true">{msg.tipo === "sucesso" ? "✅" : "⚠️"}</span>
          <span>{msg.texto}</span>
        </div>
      )}

      {activeTab === "dados" && (
        <section>
          <h2 className="cl-title font-display">
            <span aria-hidden="true">👤</span> Meus dados
          </h2>
          <div className="cl-card cl-card-pad" style={{ maxWidth: "34rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.4rem" }}>
              <span className="cl-avatar font-display">{cliente.name.charAt(0).toUpperCase()}</span>
              <div style={{ minWidth: 0 }}>
                <h3 className="font-display" style={{ fontSize: "1.35rem", fontWeight: 800, overflowWrap: "anywhere" }}>
                  {cliente.name}
                </h3>
                <p style={{ fontSize: "0.9rem", color: "var(--cl-brown)", overflowWrap: "anywhere" }}>{cliente.email}</p>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div className="cl-field">
                <label className="cl-label" htmlFor="cl-nome">Nome</label>
                <input
                  id="cl-nome"
                  type="text"
                  className="cl-input"
                  value={cliente.name}
                  onChange={(e) => setCliente({ ...cliente, name: e.target.value })}
                />
              </div>
              <div className="cl-field">
                <label className="cl-label" htmlFor="cl-whats">WhatsApp</label>
                <input
                  id="cl-whats"
                  type="tel"
                  inputMode="tel"
                  placeholder="(49) 90000-0000"
                  className="cl-input"
                  value={cliente.whatsapp}
                  onChange={(e) => setCliente({ ...cliente, whatsapp: e.target.value })}
                />
              </div>
              <div className="cl-field">
                <label className="cl-label" htmlFor="cl-email">E-mail</label>
                <input id="cl-email" type="email" className="cl-input" value={cliente.email} readOnly />
              </div>
            </div>

            <button
              type="button"
              onClick={atualizarDados}
              disabled={salvando}
              className="cl-btn cl-btn-block"
              style={{ marginTop: "1.5rem" }}
            >
              {salvando ? "Salvando..." : "Salvar alterações"}
            </button>
          </div>
        </section>
      )}

      {activeTab === "pedidos" && (
        <section>
          <h2 className="cl-title font-display">
            <span aria-hidden="true">📦</span> Meus pedidos
          </h2>
          {pedidos.length === 0 ? (
            <div className="cl-empty">
              <span>📦</span>
              <p style={{ fontSize: "1.1rem", fontWeight: 800 }}>Ainda não tem nenhum pedido por aqui.</p>
              <p style={{ fontSize: "0.9rem", color: "var(--cl-brown)", margin: "0.4rem 0 1.2rem" }}>
                Quando você comprar, ele aparece aqui assim que o pagamento for confirmado.
              </p>
              <Link href="/produtos" className="cl-btn">
                Ver os produtos
              </Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {pedidos.map((p) => {
                const st = statusPedido(p.status);
                return (
                  <article key={p.id} className={`cl-card cl-order ${st.faixa}`}>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                        <Link
                          href={`/cliente/pedidos/${p.id}`}
                          className="font-display text-xl font-extrabold underline underline-offset-4 hover:no-underline"
                        >
                          Pedido {p.code}
                        </Link>
                        <span className={`cl-badge ${st.badge}`}>{st.texto}</span>
                      </div>
                      <p style={{ fontSize: "0.85rem", color: "var(--cl-brown)", marginTop: "0.3rem" }}>
                        Feito em {new Date(p.createdAt).toLocaleDateString("pt-BR")}
                        {p.paidAt ? ` · pago em ${new Date(p.paidAt).toLocaleDateString("pt-BR")}` : ""}
                        {p.channel ? ` · via ${p.channel}` : ""}
                      </p>
                    </div>
                    <span className="cl-order-total font-display">{dinheiro(p.totalCents)}</span>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {activeTab === "tickets" && (
        <section style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <h2 className="cl-title font-display" style={{ marginBottom: 0 }}>
            <span aria-hidden="true">🎫</span> Tickets de suporte
          </h2>

          <div className="cl-card cl-card-pad" style={{ maxWidth: "40rem" }}>
            <h3 className="font-display" style={{ fontSize: "1.2rem", fontWeight: 800, marginBottom: "1rem" }}>
              Abrir um ticket novo
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div className="cl-field">
                <label className="cl-label" htmlFor="cl-assunto">Assunto</label>
                <input
                  id="cl-assunto"
                  type="text"
                  className="cl-input"
                  placeholder="Sobre o que você quer falar?"
                  value={novoTicket.subject}
                  onChange={(e) => setNovoTicket({ ...novoTicket, subject: e.target.value })}
                />
              </div>
              <div className="cl-field">
                <label className="cl-label" htmlFor="cl-mensagem">Mensagem</label>
                <textarea
                  id="cl-mensagem"
                  className="cl-input"
                  rows={4}
                  placeholder="Conta pra gente o que aconteceu..."
                  value={novoTicket.message}
                  onChange={(e) => setNovoTicket({ ...novoTicket, message: e.target.value })}
                />
              </div>
              <button type="button" onClick={criarTicket} className="cl-btn" style={{ alignSelf: "flex-start" }}>
                Enviar ticket
              </button>
            </div>
          </div>

          {tickets.length === 0 ? (
            <div className="cl-empty">
              <span>🎫</span>
              <p style={{ fontSize: "1.1rem", fontWeight: 800 }}>Nenhum ticket por enquanto.</p>
              <p style={{ fontSize: "0.9rem", color: "var(--cl-brown)", marginTop: "0.4rem" }}>
                Se precisar de ajuda, é só abrir um ticket aí em cima.
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {tickets.map((t) => {
                const st = statusTicket(t.status);
                return (
                  <article key={t.id} className="cl-card cl-card-pad" style={{ padding: "1.1rem 1.3rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem", alignItems: "flex-start" }}>
                      <h3 className="font-display" style={{ fontSize: "1.15rem", fontWeight: 800, overflowWrap: "anywhere" }}>
                        {t.subject}
                      </h3>
                      <span className={`cl-badge ${st.badge}`}>{st.texto}</span>
                    </div>
                    <div className="cl-thread">
                      <div className="cl-bubble">
                        <p className="cl-bubble-who">Você · {new Date(t.created_at).toLocaleDateString("pt-BR")}</p>
                        <p className="cl-bubble-text">{t.message}</p>
                      </div>
                      {(t.replies ?? []).map((r) => (
                        <div key={r.id} className={`cl-bubble ${r.author === "admin" ? "cl-bubble--loja" : ""}`}>
                          <p className="cl-bubble-who">
                            {r.author === "admin" ? "Resposta da loja" : "Você"} · {new Date(r.created_at).toLocaleDateString("pt-BR")}
                          </p>
                          <p className="cl-bubble-text">{r.message}</p>
                        </div>
                      ))}
                    </div>

                    {t.status === "fechado" ? (
                      <p style={{ margin: "0.8rem 0", fontSize: "0.85rem", color: "var(--cl-brown)" }}>
                        Este ticket foi fechado. Se precisar de mais alguma coisa, abre um novo.
                      </p>
                    ) : (
                      <div className="cl-field" style={{ margin: "0.9rem 0" }}>
                        <label className="cl-label" htmlFor={`resp-${t.id}`}>Responder</label>
                        <textarea
                          id={`resp-${t.id}`}
                          className="cl-input"
                          rows={3}
                          maxLength={2000}
                          placeholder="Escreve a sua resposta..."
                          value={respostas[t.id] ?? ""}
                          onChange={(e) => setRespostas({ ...respostas, [t.id]: e.target.value })}
                        />
                        <button
                          type="button"
                          className="cl-btn"
                          style={{ alignSelf: "flex-start", marginTop: "0.4rem" }}
                          disabled={enviandoResposta === t.id}
                          onClick={() => responderTicket(t.id)}
                        >
                          {enviandoResposta === t.id ? "Enviando..." : "Enviar resposta"}
                        </button>
                      </div>
                    )}
                    <p
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "0.5rem",
                        flexWrap: "wrap",
                        paddingTop: "0.6rem",
                        borderTop: "2px dashed rgba(23,17,11,0.25)",
                        fontSize: "0.75rem",
                        color: "var(--cl-brown)",
                      }}
                    >
                      <span>Aberto em {new Date(t.created_at).toLocaleDateString("pt-BR")}</span>
                      <span>Atualizado em {new Date(t.updated_at).toLocaleDateString("pt-BR")}</span>
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </ClienteShell>
  );
}
