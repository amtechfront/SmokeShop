"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import "./cliente-theme.css";

export type ClienteTab =
  | "dados"
  | "pedidos"
  | "tickets"
  | "enderecos"
  | "favoritos"
  | "notificacoes"
  | "cupons";

const GRUPOS: {
  titulo: string;
  itens: { key: ClienteTab; icon: string; label: string; href: string }[];
}[] = [
  {
    titulo: "Minha conta",
    itens: [
      { key: "dados", icon: "👤", label: "Meus dados", href: "/cliente#dados" },
      { key: "enderecos", icon: "📍", label: "Endereços", href: "/cliente/enderecos" },
    ],
  },
  {
    titulo: "Compras",
    itens: [
      { key: "pedidos", icon: "📦", label: "Meus pedidos", href: "/cliente#pedidos" },
      { key: "favoritos", icon: "❤️", label: "Favoritos", href: "/cliente/favoritos" },
      { key: "cupons", icon: "🎟️", label: "Cupons", href: "/cliente/cupons" },
    ],
  },
  {
    titulo: "Fala com a gente",
    itens: [
      { key: "notificacoes", icon: "🔔", label: "Notificações", href: "/cliente/notificacoes" },
      { key: "tickets", icon: "🎫", label: "Tickets de suporte", href: "/cliente#tickets" },
    ],
  },
];

interface Props {
  active: ClienteTab;
  onLogout: () => void;
  /** Nome do cliente. Se não vier, o próprio componente busca na sessão. */
  nome?: string;
  /** Usado só na página /cliente, onde dados/pedidos/tickets são abas da mesma tela. */
  onSelect?: (tab: ClienteTab) => void;
  children: React.ReactNode;
}

const ABAS_NA_PAGINA: ClienteTab[] = ["dados", "pedidos", "tickets"];

export default function ClienteShell({ active, onLogout, nome, onSelect, children }: Props) {
  const [nomeSessao, setNomeSessao] = useState("");

  useEffect(() => {
    if (nome) return;
    let cancelado = false;
    fetch("/api/cliente/sessao")
      .then((r) => r.json())
      .then((d) => {
        if (!cancelado && d?.cliente?.name) setNomeSessao(String(d.cliente.name));
      })
      .catch(() => {});
    return () => {
      cancelado = true;
    };
  }, [nome]);

  const nomeCompleto = nome || nomeSessao;
  const primeiroNome = nomeCompleto.trim().split(/\s+/)[0] || "";

  return (
    <div className="cl-root">
      <section className="cl-hero" aria-label="Boas-vindas">
        <div className="cl-sun" aria-hidden="true" />
        <div className="cl-sun-core" aria-hidden="true">
          ✌️
        </div>
        <div className="cl-hero-inner">
          <span className="cl-hero-tag">Área do cliente</span>
          <h1 className="cl-hero-title font-display">
            {primeiroNome ? `Fala, ${primeiroNome}!` : "Bem-vindo de volta!"}
          </h1>
          <p className="cl-hero-sub">
            Aqui você acompanha seus pedidos, cuida dos seus dados e fala com a loja quando precisar.
          </p>
        </div>
      </section>
      <div className="stripe" />

      <div className="cl-wrap">
        <nav className="cl-nav" aria-label="Menu da área do cliente">
          {GRUPOS.map((grupo) => (
            <div key={grupo.titulo} style={{ display: "contents" }}>
              <p className="cl-nav-group">{grupo.titulo}</p>
              <div className="cl-nav-list">
                {grupo.itens.map((item) => {
                  const atual = item.key === active;
                  const conteudo = (
                    <>
                      <span className="cl-nav-ico" aria-hidden="true">
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </>
                  );
                  if (onSelect && ABAS_NA_PAGINA.includes(item.key)) {
                    return (
                      <button
                        key={item.key}
                        type="button"
                        className="cl-nav-item"
                        aria-current={atual ? "page" : undefined}
                        onClick={() => onSelect(item.key)}
                      >
                        {conteudo}
                      </button>
                    );
                  }
                  return (
                    <Link
                      key={item.key}
                      href={item.href}
                      className="cl-nav-item"
                      aria-current={atual ? "page" : undefined}
                    >
                      {conteudo}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="cl-nav-logout">
            <button type="button" className="cl-logout" onClick={onLogout}>
              Sair da conta
            </button>
          </div>
        </nav>

        <main className="cl-main">{children}</main>
      </div>
    </div>
  );
}
