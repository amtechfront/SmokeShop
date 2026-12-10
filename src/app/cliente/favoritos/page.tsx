"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { endClientSession } from "@/lib/auth-client";

interface Favorite {
  id: string;
  productId: string;
  createdAt: string;
}

export default function FavoritosPage() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);

  useEffect(() => {
    carregarFavoritos();
  }, []);

  async function carregarFavoritos() {
    try {
      const res = await fetch("/api/cliente/favoritos");
      if (res.status === 401) {
        window.location.href = "/cliente/login";
        return;
      }
      const data = await res.json();
      setFavorites(data.favorites || []);
    } catch (e) {
      console.error("Erro ao carregar favoritos:", e);
    } finally {
      setLoading(false);
    }
  }

  async function removerFavorito(productId: string) {
    const res = await fetch(`/api/cliente/favoritos?productId=${encodeURIComponent(productId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMsg({ tipo: "sucesso", texto: "Produto removido dos favoritos" });
      setTimeout(() => setMsg(null), 3000);
      carregarFavoritos();
    } else {
      setMsg({ tipo: "erro", texto: "Erro ao remover favorito" });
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
            <NavButton tab="favoritos" icon="❤️" label="Meus Favoritos" active={true} onClick={() => {}} />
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
            ❤️ Meus Favoritos
          </h2>

          {favorites.length === 0 ? (
            <div className="text-center py-12">
              <span className="text-4xl mb-2 block">❤️</span>
              <p className="text-lg text-[#5b4a33]">Nenhum favorito ainda.</p>
              <p className="text-sm text-[#5b4a33] mt-2">Adicione produtos aos seus favoritos para encontrá-los facilmente aqui.</p>
              <Link href="/produtos" className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-[#17110b] bg-[#f2b705] border-b-3 border-[#17110b] rounded-md hover:bg-[#d7352b] hover:text-[#fff] transition-colors">
                Ver produtos
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.map((fav) => (
                <div key={fav.id} className="bg-[#fff8e6] border-2 border-[#17110b] rounded-xl p-4 flex flex-col gap-3">
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-lg">{fav.productId}</span>
                    <button
                      onClick={() => removerFavorito(fav.productId)}
                      className="text-xs font-bold text-[#d7352b] hover:text-[#17110b] hover:underline"
                    >
                      Remover
                    </button>
                  </div>
                  <p className="text-xs text-[#5b4a33] font-mono">
                    Adicionado em: {new Date(fav.createdAt).toLocaleDateString("pt-BR")}
                  </p>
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
