"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import ClienteShell from "@/components/cliente/ClienteShell";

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
      <div className="cl-root">
        <div className="cl-loading">
          <div className="cl-spinner" role="status" aria-label="Carregando" />
        </div>
      </div>
    );
  }

  return (
    <ClienteShell active="favoritos" onLogout={fazerLogout}>
          {msg && (
            <div
              className={`cl-alert ${msg.tipo === "sucesso" ? "cl-alert--ok" : "cl-alert--err"}`}
            >
              {msg.tipo === "sucesso" ? "✅" : "⚠️"}
              <span className="text-sm font-medium">{msg.texto}</span>
            </div>
          )}

          <h2 className="cl-title font-display">
            ❤️ Meus Favoritos
          </h2>

          {favorites.length === 0 ? (
            <div className="cl-empty">
              <span className="text-4xl mb-2 block">❤️</span>
              <p className="text-lg text-[#5b4a33]">Nenhum favorito ainda.</p>
              <p className="text-sm text-[#5b4a33] mt-2">Adicione produtos aos seus favoritos para encontrá-los facilmente aqui.</p>
              <Link href="/produtos" className="mt-4 inline-flex items-center gap-2 cl-btn">
                Ver produtos
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.map((fav) => (
                <div key={fav.id} className="cl-card p-4 flex flex-col gap-3">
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
        </ClienteShell>
  );
}
