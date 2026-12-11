"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ClienteShell from "@/components/cliente/ClienteShell";

interface OrderItem {
  productId: string;
  productName: string;
  unit: string;
  quantity: number;
  unitCents: number;
  variantLabel: string;
}

interface OrderDetail {
  id: string;
  code: string;
  status: string;
  totalCents: number;
  trackingCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  createdAt: string;
  paidAt: string | null;
  channel: string;
  items: OrderItem[];
}

function statusPedido(status: string): { texto: string; badge: string; faixa: string } {
  switch (status) {
    case "aguardando_pagamento":
      return { texto: "Aguardando pagamento", badge: "cl-badge--wait", faixa: "cl-order--wait" };
    case "pagamento_confirmado":
      return { texto: "Pago", badge: "cl-badge--ok", faixa: "cl-order--ok" };
    case "enviado":
      return { texto: "A caminho", badge: "cl-badge--dark", faixa: "cl-order--dark" };
    case "entregue":
      return { texto: "Entregue", badge: "cl-badge--ok", faixa: "cl-order--ok" };
    case "cancelado":
      return { texto: "Cancelado", badge: "cl-badge--off", faixa: "cl-order--off" };
    default:
      return { texto: status.replace(/_/g, " "), badge: "", faixa: "cl-order--dark" };
  }
}

function dinheiro(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function PedidoDetalhePage({ params }: { params: Promise<{ id: string }> }) {
  const [pedido, setPedido] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [id, setId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { id: pid } = await params;
      setId(pid);
    })();
  }, []);

  useEffect(() => {
    if (!id) return;
    let cancelado = false;
    (async () => {
      try {
        const res = await fetch(`/api/cliente/pedidos/${id}`);
        if (cancelado) return;
        if (res.status === 401) {
          window.location.href = "/cliente/login";
          return;
        }
        if (res.status === 404) {
          setErro("Pedido não encontrado.");
          setLoading(false);
          return;
        }
        if (!res.ok) {
          setErro("Não foi possível carregar o pedido. Tente novamente.");
          setLoading(false);
          return;
        }
        const data = await res.json();
        if (cancelado) return;
        setPedido(data);
      } catch (e) {
        if (cancelado) return;
        console.error("Erro ao carregar pedido:", e);
        setErro("Não foi possível carregar o pedido. Tente novamente.");
      } finally {
        if (!cancelado) setLoading(false);
      }
    })();
    return () => {
      cancelado = true;
    };
  }, [id]);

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

  if (erro || !pedido) {
    return (
      <ClienteShell active="pedidos" onLogout={fazerLogout}>
        <section>
          <h2 className="cl-title font-display">Pedido</h2>
          <div className="cl-card cl-card-pad" style={{ maxWidth: "34rem" }}>
            {erro ? (
              <p style={{ color: "var(--cl-brown)", fontWeight: 800 }}>{erro}</p>
            ) : (
              <p>Pedido não encontrado.</p>
            )}
            <Link href="/cliente#pedidos" className="cl-btn mt-4 inline-block">
              Voltar aos pedidos
            </Link>
          </div>
        </section>
      </ClienteShell>
    );
  }

  const st = statusPedido(pedido.status);

  return (
    <ClienteShell active="pedidos" onLogout={fazerLogout}>
      <section>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.2rem" }}>
          <div>
            <h2 className="cl-title font-display">
              <span aria-hidden="true">📦</span> Pedido {pedido.code}
            </h2>
            <p style={{ fontSize: "0.85rem", color: "var(--cl-brown)" }}>
              Feito em {new Date(pedido.createdAt).toLocaleDateString("pt-Br")}
              {pedido.paidAt ? ` · pago em ${new Date(pedido.paidAt).toLocaleDateString("pt-BR")}` : ""}
              {pedido.channel ? ` · via ${pedido.channel}` : ""}
            </p>
          </div>
          <span className={`cl-badge ${st.badge}`}>{st.texto}</span>
        </div>

        <div className="cl-card cl-card-pad" style={{ maxWidth: "34rem" }}>
          <div style={{ marginBottom: "1.2rem" }}>
            <span className="cl-order-total font-display">{dinheiro(pedido.totalCents)}</span>
          </div>

          <h3 style={{ fontSize: "1.1rem", fontWeight: 800, marginBottom: "0.8rem" }}>Itens</h3>
          <ul className="divide-y divide-ink/40 px-5">
            {pedido.items.map((item) => (
              <li key={item.productId} className="flex justify-between gap-4 py-4">
                <div>
                  <p className="font-bold text-ink">{item.quantity}x {item.productName}</p>
                  <p className="text-sm text-muted">
                    {item.unit}{item.variantLabel ? ` · ${item.variantLabel}` : ""}
                  </p>
                </div>
                <span className="font-extrabold text-ink">{dinheiro(item.unitCents * item.quantity)}</span>
              </li>
            ))}
          </ul>

          <div style={{ marginTop: "1.2rem" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 800, marginBottom: "0.8rem" }}>Entrega</h3>
            <p className="text-sm text-[#5b4a33]">{pedido.shippingAddress || "Endereço não informado."}</p>
            {pedido.trackingCode ? (
              <p className="mt-2 text-sm font-semibold text-[#2f9e4f]">
                📦 Rastreio: {pedido.trackingCode}
              </p>
            ) : null}
          </div>

          <Link href="/cliente#pedidos" className="cl-btn mt-6 inline-block">
            Voltar aos pedidos
          </Link>
        </div>
      </section>
    </ClienteShell>
  );
}
