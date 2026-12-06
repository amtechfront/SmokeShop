"use client";

import React, { useState } from "react";
import { DEFAULT_KIT_CONFIG, KitConfig } from "@/types/kit-builder";

interface AdminKitConfigCardProps {
  initialConfig?: KitConfig;
  onSaveConfig: (
    nextConfig: KitConfig
  ) => Promise<{ ok: boolean; message?: string }>;
}

export default function AdminKitConfigCard({
  initialConfig = DEFAULT_KIT_CONFIG,
  onSaveConfig,
}: AdminKitConfigCardProps) {
  const [form, setForm] = useState<KitConfig>(initialConfig);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await onSaveConfig(form);
      setStatusMsg({
        ok: res.ok,
        text:
          res.message ??
          (res.ok ? "Configurações do kit salvas!" : "Falha ao salvar."),
      });
    } catch {
      setStatusMsg({
        ok: false,
        text: "Erro inesperado ao salvar configurações.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card space-y-5 p-5 sm:p-6 text-ink">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl text-ink">Configurações — Monte o seu Kit</h2>
          <p className="mt-1 text-sm text-muted">
            Ajuste os marcos da barra horizontal, descontos, brinde e frete
            grátis estadual.
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-extrabold">
          <input
            type="checkbox"
            checked={form.enabled}
            onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
            className="input"
          />
          Ativo
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="space-y-2.5 rounded-[14px] border-[3px] border-ink bg-bg p-4">
          <div className="text-xs font-extrabold uppercase text-ink">
            Marco 1 (Kit Iniciante)
          </div>
          <label className="block text-xs font-bold">
            Mín. itens
            <input
              type="number"
              min={1}
              max={50}
              value={form.tier1MinItems}
              onChange={(e) =>
                setForm({ ...form, tier1MinItems: Number(e.target.value) || 1 })
              }
              className="input mt-1"
            />
          </label>
          <label className="block text-xs font-bold">
            Subtotal mín. (R$)
            <input
              type="number"
              min={0}
              step="0.01"
              value={form.tier1MinSubtotal}
              onChange={(e) =>
                setForm({
                  ...form,
                  tier1MinSubtotal: Number(e.target.value) || 0,
                })
              }
              className="input mt-1"
            />
          </label>
          <label className="block text-xs font-bold">
            Desconto (%)
            <input
              type="number"
              min={0}
              max={80}
              value={form.tier1DiscountPercent}
              onChange={(e) =>
                setForm({
                  ...form,
                  tier1DiscountPercent: Number(e.target.value) || 0,
                })
              }
              className="input mt-1"
            />
          </label>
        </div>

        <div className="space-y-2.5 rounded-[14px] border-[3px] border-ink bg-bg p-4">
          <div className="text-xs font-extrabold uppercase text-ink">
            Marco 2 (Kit Completo)
          </div>
          <label className="block text-xs font-bold">
            Subtotal mín. (R$)
            <input
              type="number"
              min={0}
              step="0.01"
              value={form.tier2MinSubtotal}
              onChange={(e) =>
                setForm({
                  ...form,
                  tier2MinSubtotal: Number(e.target.value) || 0,
                })
              }
              className="input mt-1"
            />
          </label>
          <label className="block text-xs font-bold">
            Desconto (%)
            <input
              type="number"
              min={0}
              max={80}
              value={form.tier2DiscountPercent}
              onChange={(e) =>
                setForm({
                  ...form,
                  tier2DiscountPercent: Number(e.target.value) || 0,
                })
              }
              className="input mt-1"
            />
          </label>
          <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs font-bold">
            <input
              type="checkbox"
              checked={form.tier2GiftEnabled}
              onChange={(e) =>
                setForm({ ...form, tier2GiftEnabled: e.target.checked })
              }
              className="input"
            />
            Liberar brinde
          </label>
          <label className="block text-xs font-bold">
            Descrição do brinde
            <input
              type="text"
              maxLength={120}
              value={form.tier2GiftLabel}
              onChange={(e) =>
                setForm({ ...form, tier2GiftLabel: e.target.value })
              }
              className="input mt-1"
            />
          </label>
        </div>

        <div className="space-y-2.5 rounded-[14px] border-[3px] border-ink bg-bg p-4">
          <div className="text-xs font-extrabold uppercase text-ink">
            Marco 3 (Sessão Fechada)
          </div>
          <label className="block text-xs font-bold">
            Subtotal mín. (R$)
            <input
              type="number"
              min={0}
              step="0.01"
              value={form.tier3MinSubtotal}
              onChange={(e) =>
                setForm({
                  ...form,
                  tier3MinSubtotal: Number(e.target.value) || 0,
                })
              }
              className="input mt-1"
            />
          </label>
          <label className="block text-xs font-bold">
            Desconto (%)
            <input
              type="number"
              min={0}
              max={80}
              value={form.tier3DiscountPercent}
              onChange={(e) =>
                setForm({
                  ...form,
                  tier3DiscountPercent: Number(e.target.value) || 0,
                })
              }
              className="input mt-1"
            />
          </label>
          <label className="flex cursor-pointer items-center gap-2 pt-2 text-xs font-bold">
            <input
              type="checkbox"
              checked={form.tier3FreeStateShipping}
              onChange={(e) =>
                setForm({ ...form, tier3FreeStateShipping: e.target.checked })
              }
              className="input"
            />
            Frete grátis no estado
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setForm(DEFAULT_KIT_CONFIG)}
          className="btn-secondary"
        >
          Restaurar padrão
        </button>

        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? "Salvando..." : "Salvar configurações do kit"}
        </button>
      </div>

      {statusMsg && (
        <p className={statusMsg.ok ? "alert alert-ok text-sm" : "alert text-sm"}>
          {statusMsg.text}
        </p>
      )}
    </form>
  );
}
