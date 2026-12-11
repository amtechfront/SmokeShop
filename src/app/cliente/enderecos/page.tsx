"use client";

import { useState, useEffect } from "react";
import ClienteShell from "@/components/cliente/ClienteShell";

interface Address {
  id: string;
  label: string;
  rua: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  uf: string;
  cep: string;
  is_default: boolean;
}

export default function EnderecosPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);
  const [novoEndereco, setNovoEndereco] = useState<{
    label: string; rua: string; numero: string; complemento: string;
    bairro: string; cidade: string; uf: string; cep: string;
    is_default: boolean;
  }>({ label: "Casa", rua: "", numero: "", complemento: "", bairro: "", cidade: "", uf: "", cep: "", is_default: false });

  useEffect(() => {
    carregarEnderecos();
  }, []);

  async function carregarEnderecos() {
    try {
      const res = await fetch("/api/cliente/enderecos");
      if (res.status === 401) {
        window.location.href = "/cliente/login";
        return;
      }
      const data = await res.json();
      setAddresses(data.addresses || []);
    } catch (e) {
      console.error("Erro ao carregar endereços:", e);
    } finally {
      setLoading(false);
    }
  }

  async function salvarEndereco() {
    if (!novoEndereco.rua || !novoEndereco.numero || !novoEndereco.bairro || !novoEndereco.cidade || !novoEndereco.uf || !novoEndereco.cep) {
      setMsg({ tipo: "erro", texto: "Preencha todos os campos obrigatórios" });
      return;
    }

    const res = await fetch("/api/cliente/enderecos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(novoEndereco),
    });

    if (res.ok) {
      setMsg({ tipo: "sucesso", texto: "Endereço salvo com sucesso!" });
      setTimeout(() => setMsg(null), 3000);
      carregarEnderecos();
      setNovoEndereco({ label: "Casa", rua: "", numero: "", complemento: "", bairro: "", cidade: "", uf: "", cep: "", is_default: false });
    } else {
      setMsg({ tipo: "erro", texto: "Erro ao salvar endereço" });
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
    <ClienteShell active="enderecos" onLogout={fazerLogout}>
          {msg && (
            <div
              className={`cl-alert ${msg.tipo === "sucesso" ? "cl-alert--ok" : "cl-alert--err"}`}
            >
              {msg.tipo === "sucesso" ? "✅" : "⚠️"}
              <span className="text-sm font-medium">{msg.texto}</span>
            </div>
          )}

          <h2 className="cl-title font-display">
            📍 Meus Endereços
          </h2>

          <div className="cl-card p-6 max-w-xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="cl-avatar">
                📍
              </span>
              <div>
                <h3 className="font-display text-xl font-extrabold">Endereço de entrega</h3>
                <p className="text-sm text-[#5b4a33]">Gerencie seus endereços para entrega</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="cl-label">Rótulo</label>
                    <input
                      type="text"
                      value={novoEndereco.label}
                      onChange={(e) => setNovoEndereco({ ...novoEndereco, label: e.target.value })}
                      placeholder="ex: Casa"
                      className="cl-input"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="cl-label">CEP</label>
                    <input
                      type="text"
                      value={novoEndereco.cep}
                      onChange={(e) => setNovoEndereco({ ...novoEndereco, cep: e.target.value })}
                      placeholder="01001000"
                      className="cl-input font-mono"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="cl-label">Rua</label>
                  <input
                    type="text"
                    value={novoEndereco.rua}
                    onChange={(e) => setNovoEndereco({ ...novoEndereco, rua: e.target.value })}
                    placeholder="ex: Rua das Flores"
                    className="cl-input"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="cl-label">Número</label>
                    <input
                      type="text"
                      value={novoEndereco.numero}
                      onChange={(e) => setNovoEndereco({ ...novoEndereco, numero: e.target.value })}
                      className="cl-input"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="cl-label">Complemento</label>
                    <input
                      type="text"
                      value={novoEndereco.complemento}
                      onChange={(e) => setNovoEndereco({ ...novoEndereco, complemento: e.target.value })}
                      placeholder="ex: Apto 101"
                      className="cl-input"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="cl-label">Bairro</label>
                    <input
                      type="text"
                      value={novoEndereco.bairro}
                      onChange={(e) => setNovoEndereco({ ...novoEndereco, bairro: e.target.value })}
                      className="cl-input"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="cl-label">Cidade</label>
                    <input
                      type="text"
                      value={novoEndereco.cidade}
                      onChange={(e) => setNovoEndereco({ ...novoEndereco, cidade: e.target.value })}
                      className="cl-input"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="cl-label">UF</label>
                    <input
                      type="text"
                      value={novoEndereco.uf}
                      onChange={(e) => setNovoEndereco({ ...novoEndereco, uf: e.target.value.toUpperCase() })}
                      placeholder="SP"
                      className="cl-input uppercase"
                      maxLength={2}
                    />
                  </div>
                </div>
                <div className="flex items-end gap-2">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={novoEndereco.is_default}
                      onChange={(e) => setNovoEndereco({ ...novoEndereco, is_default: e.target.checked })}
                      className="h-4 w-4 accent-[#2f9e4f]"
                    />
                    <span>Endereço padrão</span>
                  </label>
                </div>
                <button
                  onClick={salvarEndereco}
                  className="mt-4 w-full flex items-center justify-center gap-2 cl-btn"
                >
                  Salvar endereço
                </button>
              </div>
            </div>

            {addresses.length > 0 && (
              <div className="mt-8">
                <h3 className="text-lg font-bold text-[#17110b] mb-4">Endereços salvos</h3>
                <div className="space-y-3">
                  {addresses.map((a) => (
                    <div key={a.id} className="cl-card cl-card-hover flex items-start gap-3 p-4">
                      <div className="flex-1">
                        <div className="flex items-start gap-2">
                          <span className="font-bold">{a.label}</span>
                          {a.is_default && (
                            <span className="cl-badge cl-badge--ok">Padrão</span>
                          )}
                        </div>
                        <p className="text-sm text-[#5b4a33] mt-1">
                          {a.rua}, {a.numero}{a.complemento ? ` - ${a.complemento}` : ""}, {a.bairro} - {a.cidade}/{a.uf} - CEP {a.cep}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </ClienteShell>
  );
}
