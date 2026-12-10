"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { endClientSession } from "@/lib/auth-client";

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
            <NavButton tab="enderecos" icon="📍" label="Meus Endereços" active={true} onClick={() => {}} />
            <NavButton tab="favoritos" icon="❤️" label="Meus Favoritos" active={false} onClick={() => window.location.href = "/cliente/favoritos"} />
            <NavButton tab="notificacoes" icon="🔔" label="Minhas Notificações" active={false} onClick={() => window.location.href = "/cliente/notificacoes"} />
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
            📍 Meus Endereços
          </h2>

          <div className="bg-[#fff8e6] border-2 border-[#17110b] rounded-xl p-6 max-w-xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-10 h-10 rounded-full bg-[#17110b] text-[#f4e8c8] flex items-center justify-center text-lg font-bold">
                📍
              </span>
              <div>
                <h3 className="font-bold text-lg">Endereço de entrega</h3>
                <p className="text-sm text-[#5b4a33]">Gerencie seus endereços para entrega</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-sm text-muted">Rótulo</label>
                    <input
                      type="text"
                      value={novoEndereco.label}
                      onChange={(e) => setNovoEndereco({ ...novoEndereco, label: e.target.value })}
                      placeholder="ex: Casa"
                      className="px-4 py-2 text-sm border-2 border-[#17110b] rounded-lg bg-transparent focus:border-[#2f9e4f] outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-sm text-muted">CEP</label>
                    <input
                      type="text"
                      value={novoEndereco.cep}
                      onChange={(e) => setNovoEndereco({ ...novoEndereco, cep: e.target.value })}
                      placeholder="01001000"
                      className="px-4 py-2 text-sm border-2 border-[#17110b] rounded-lg bg-transparent focus:border-[#2f9e4f] outline-none font-mono"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-sm text-muted">Rua</label>
                  <input
                    type="text"
                    value={novoEndereco.rua}
                    onChange={(e) => setNovoEndereco({ ...novoEndereco, rua: e.target.value })}
                    placeholder="ex: Rua das Flores"
                    className="px-4 py-2 text-sm border-2 border-[#17110b] rounded-lg bg-transparent focus:border-[#2f9e4f] outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-sm text-muted">Número</label>
                    <input
                      type="text"
                      value={novoEndereco.numero}
                      onChange={(e) => setNovoEndereco({ ...novoEndereco, numero: e.target.value })}
                      className="px-4 py-2 text-sm border-2 border-[#17110b] rounded-lg bg-transparent focus:border-[#2f9e4f] outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-sm text-muted">Complemento</label>
                    <input
                      type="text"
                      value={novoEndereco.complemento}
                      onChange={(e) => setNovoEndereco({ ...novoEndereco, complemento: e.target.value })}
                      placeholder="ex: Apto 101"
                      className="px-4 py-2 text-sm border-2 border-[#17110b] rounded-lg bg-transparent focus:border-[#2f9e4f] outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-sm text-muted">Bairro</label>
                    <input
                      type="text"
                      value={novoEndereco.bairro}
                      onChange={(e) => setNovoEndereco({ ...novoEndereco, bairro: e.target.value })}
                      className="px-4 py-2 text-sm border-2 border-[#17110b] rounded-lg bg-transparent focus:border-[#2f9e4f] outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-sm text-muted">Cidade</label>
                    <input
                      type="text"
                      value={novoEndereco.cidade}
                      onChange={(e) => setNovoEndereco({ ...novoEndereco, cidade: e.target.value })}
                      className="px-4 py-2 text-sm border-2 border-[#17110b] rounded-lg bg-transparent focus:border-[#2f9e4f] outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-sm text-muted">UF</label>
                    <input
                      type="text"
                      value={novoEndereco.uf}
                      onChange={(e) => setNovoEndereco({ ...novoEndereco, uf: e.target.value.toUpperCase() })}
                      placeholder="SP"
                      className="px-4 py-2 text-sm border-2 border-[#17110b] rounded-lg bg-transparent focus:border-[#2f9e4f] outline-none text-uppercase"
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
                      className="rounded border-[#17110b] text-[#f2b705] focus:ring-[#f2b70f]"
                    />
                    <span>Endereço padrão</span>
                  </label>
                </div>
                <button
                  onClick={salvarEndereco}
                  className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold text-[#17110b] bg-[#f2b705] border-b-3 border-[#17110b] rounded-md hover:bg-[#d7352b] hover:text-[#fff] transition-colors"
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
                    <div key={a.id} className="p-4 bg-[#f4e8c8] rounded-lg border border-[#17110b] flex items-start gap-3">
                      <div className="flex-1">
                        <div className="flex items-start gap-2">
                          <span className="font-bold">{a.label}</span>
                          {a.is_default && (
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#2f9e4f]/30 text-[#2f9e4f]">Padrão</span>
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
