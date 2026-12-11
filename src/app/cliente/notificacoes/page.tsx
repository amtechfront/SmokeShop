"use client";

import { useState, useEffect } from "react";
import ClienteShell from "@/components/cliente/ClienteShell";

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
      <div className="cl-root">
        <div className="cl-loading">
          <div className="cl-spinner" role="status" aria-label="Carregando" />
        </div>
      </div>
    );
  }

  return (
    <ClienteShell active="notificacoes" onLogout={fazerLogout}>
          {msg && (
            <div
              className={`cl-alert ${msg.tipo === "sucesso" ? "cl-alert--ok" : "cl-alert--err"}`}
            >
              {msg.tipo === "sucesso" ? "✅" : "⚠️"}
              <span className="text-sm font-medium">{msg.texto}</span>
            </div>
          )}

          <h2 className="cl-title font-display">
            🔔 Minhas Notificações
          </h2>

          {notifications.length === 0 ? (
            <div className="cl-empty">
              <span className="text-4xl mb-2 block">🔔</span>
              <p className="text-lg text-[#5b4a33]">Nenhuma notificação ainda.</p>
              <p className="text-sm text-[#5b4a33] mt-2">As notificações aparecerão aqui quando houver novidades sobre seus pedidos.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div key={n.id} className={`cl-card flex flex-col gap-3 p-4 ${n.read ? "opacity-70" : ""}`} style={n.read ? undefined : { borderLeft: "12px solid #f2b705" }}>
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-lg">{n.title}</span>
                    <span className={`cl-badge ${n.read ? "" : "cl-badge--wait"}`}>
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
        </ClienteShell>
  );
}
