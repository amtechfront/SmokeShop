"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { endClientSession } from "@/lib/auth-client";

interface Notification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export default function NotificacoesPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);

  useEffect(() => {
    carregarNotificacoes();
  }, []);

  async function carregarNotificacoes() {
    try {
      const res = await fetch("/api/cliente/notificacoes");
      if (res.status === 401) {
        window.location.href = "/cliente/login";
        return;
      }
      const data = await res.json();
      setNotifications(data.notifications || []);
    } catch (e) {
      console.error("Erro ao carregar notificações:", e);
    } finally {
      setLoading(false);
    }
  }

  async function marcarComoLido(id: string) {
    const res = await fetch("/api/cliente/notificacoes", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notificationId: id, read: true }),
    });
    if (res.ok) {
      setNotifications(notifications.map((n) => n.id === id ? { ...n, read: true } : n));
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

  return (
    <div className="min-h-screen bg-[#f4e8c8] text-[#17110b]">
      <header className="bg-[#17110b] text-[#f4e8c8] px-6 py-4 flex items-center justify-between">
        <Link href="/cliente" className="flex items-center gap-2">
          <span className="font-display text-xl font-extrabold">S</span>
          <span className="font-display text-xl font-extrabold text-[#f2b705]">S</span>
        </Link>
        <div className="flex items-center gap-4">
          <button
            onClick={fazerLogout}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-[#17110b] bg-[#f2b705] border-b-3 border-[#17110b] rounded-md hover:bg-[#d7352b] hover:text-[#fff] transition-colors"
          >
            Sair
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        <nav className="w-64 bg-[#2f9e4f] text-[#f4e8c8] hidden md:flex flex-col border-r border-[#d7352b]/30">
          <div className="p-6 border-b border-[#d7352b]/30 flex items-center gap-3">
            <span className="text-2xl font-bold">S</span>
            <span className="font-display text-lg font-extrabold text-[#f2b705]">S</span>
          </div>
          <div className="flex-1 flex flex-col gap-1 p-4">
            <NavButton tab="dados" icon="👤" label="Meus Dados" active={false} onClick={() => window.location.href = "/cliente"} />
            <NavButton tab="pedidos" icon="📦" label="Meus Pedidos" active={false} onClick={() => window.location.href = "/cliente"} />
            <NavButton tab="tickets" icon="🎫" label="Meus Tickets" active={false} onClick={() => window.location.href = "/cliente"} />
            <NavButton tab="enderecos" icon="📍" label="Meus Endereços" active={false} onClick={() => window.location.href = "/cliente/enderecos"} />
            <NavButton tab="favoritos" icon="❤️" label="Meus Favoritos" active={false} onClick={() => window.location.href = "/cliente/favoritos"} />
            <NavButton tab="notificacoes" icon="🔔" label="Minhas Notificações" active={true} onClick={() => {}} />
            <NavButton tab="cupons" icon="🎟️" label="Meus Cupons" active={false} onClick={() => window.location.href = "/cliente/cupons"} />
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

          <h2 className="text-2xl font-extrabold mb-6 flex items-center gap-2">
            🔔 Minhas Notificações
          </h2>

          {notifications.length === 0 ? (
            <div className="text-center py-12">
              <span className="text-4xl mb-2 block">🔔</span>
              <p className="text-lg text-[#5b4a33]">Nenhuma notificação ainda.</p>
              <p className="text-sm text-[#5b4a33] mt-2">As notificações aparecerão aqui quando houver novidades sobre seus pedidos.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div key={n.id} className={`bg-[#fff8e6] border-2 rounded-xl p-4 flex flex-col gap-3 ${n.read ? "border-[#17110b]/30 text-[#17110b]" : "border-[#f2b705] bg-[#f2b705]/30 border-[#f2b705]"}`}>
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-lg">{n.title}</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${n.read ? "text-[#17110b] bg-[#17110b]/30" : "text-[#f2b705] bg-[#f2b705]/30"}`}>
                      {n.read ? "Lida" : "Não lida"}
                    </span>
                  </div>
                  <p className="text-sm text-[#5b4a33]">{n.message}</p>
                  <p className="text-xs text-[#5b4a33] font-mono text-right">
                    {new Date(n.created_at).toLocaleDateString("pt-BR")}
                  </p>
                  {!n.read && (
                    <button
                      onClick={() => marcarComoLido(n.id)}
                      className="text-xs font-bold text-[#2f9e4f] hover:underline"
                    >
                      Marcar como lida
                    </button>
                  )}
                </div>
              ))}
            </div>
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
  tab: string;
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
