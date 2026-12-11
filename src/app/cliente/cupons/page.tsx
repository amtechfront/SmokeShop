"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import ClienteShell from "@/components/cliente/ClienteShell";

interface Coupon {
  id: string;
  code: string;
  type: string;
  valueCents: number;
  minSubtotalCents: number;
  maxUses: number | null;
  expiresAt: string | null;
  used: boolean;
  createdAt: string;
}

export default function CuponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);

  useEffect(() => {
    carregarCupons();
  }, []);

  async function carregarCupons() {
    try {
      const res = await fetch("/api/cliente/cupons");
      if (res.status === 401) {
        window.location.href = "/cliente/login";
        return;
      }
      const data = await res.json();
      setCoupons(data.coupons || []);
    } catch (e) {
      console.error("Erro ao carregar cupons:", e);
    } finally {
      setLoading(false);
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
    <ClienteShell active="cupons" onLogout={fazerLogout}>
          {msg && (
            <div
              className={`cl-alert ${msg.tipo === "sucesso" ? "cl-alert--ok" : "cl-alert--err"}`}
            >
              {msg.tipo === "sucesso" ? "✅" : "⚠️"}
              <span className="text-sm font-medium">{msg.texto}</span>
            </div>
          )}

          <h2 className="cl-title font-display">
            🎟️ Meus Cupons
          </h2>

          {coupons.length === 0 ? (
            <div className="cl-empty">
              <span className="text-4xl mb-2 block">🎟️</span>
              <p className="text-lg text-[#5b4a33]">Nenhum cupom disponível.</p>
              <p className="text-sm text-[#5b4a33] mt-2">Os cupons disponíveis aparecerão aqui.</p>
              <Link href="/produtos" className="mt-4 inline-flex items-center gap-2 cl-btn">
                Ver produtos
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {coupons.map((c) => (
                <div key={c.id} className={`cl-card flex flex-col gap-4 p-6 ${c.used ? "opacity-60" : ""}`} style={{ borderStyle: "dashed", boxShadow: c.used ? "none" : "5px 5px 0 #f2b705" }}>
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-xl text-[#17110b]">{c.code}</span>
                    <span className={`cl-badge ${c.used ? "cl-badge--dark" : "cl-badge--ok"}`}>
                      {c.used ? "Usado" : "Disponível"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-[#17110b]">R$ {(c.valueCents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
                    <span className="text-xs text-[#5b4a33] font-mono">{c.type === "percent" ? "% de desconto" : "desconto fixo"}</span>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-[#5b4a33]">
                      Valor mínimo: R$ {(c.minSubtotalCents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </p>
                    {c.expiresAt && (
                      <p className="text-sm text-[#5b4a33]">
                        Válido até: {new Date(c.expiresAt).toLocaleDateString("pt-BR")}
                      </p>
                    )}
                    {c.maxUses !== null && (
                      <p className="text-sm text-[#5b4a33]">
                        Limite de uso: {c.maxUses}
                      </p>
                    )}
                  </div>
                  {c.used && (
                    <div className="mt-2 text-xs text-[#d7352b]">
                      Cupom já utilizado
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </ClienteShell>
  );
}
