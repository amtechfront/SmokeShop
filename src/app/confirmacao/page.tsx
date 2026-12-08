import Link from "next/link";
import { ClearCartOnMount } from "@/components/ClearCartOnMount";
import { PedidoStatusPoller } from "@/components/PedidoStatusPoller";
import { buscarPedidoPublico, type PedidoPublico } from "@/lib/pedido-publico";

export const dynamic = "force-dynamic";

type Params = {
  pedido?: string;
  status?: string;
  collection_status?: string;
  external_reference?: string;
};

type Tela = "pago" | "pendente" | "falhou" | "whatsapp";

const FALHA = ["failure", "rejected", "null", "cancelado", "cancelled"];
const PENDENTE = ["pending", "in_process", "aguardando_pagamento"];
const PAGO = ["approved", "pagamento_confirmado"];

const PASSOS_WHATSAPP = [
  "Envie a mensagem do pedido no WhatsApp.",
  "Confirmamos o pagamento e separamos os produtos.",
  "Combinamos a entrega com você.",
];
const PASSOS_PAGO = [
  "Pagamento recebido pelo Mercado Pago.",
  "Separamos os produtos do seu pedido.",
  "Combinamos a entrega com você.",
];
const PASSOS_PENDENTE = [
  "O Mercado Pago está confirmando o pagamento.",
  "Pix e boleto podem levar alguns minutos.",
  "Assim que confirmar, a gente separa o pedido.",
];

// O status do servidor manda. O da URL só entra quando não achamos o pedido,
// ou para dizer que o pagamento falhou (o banco continua "aguardando" nesse caso).
function decidirTela(pedido: PedidoPublico | null, statusUrl: string | null): Tela {
  if (pedido) {
    const s = pedido.status;
    const mp = pedido.channel === "mercadopago";
    if (FALHA.includes(s)) return "falhou";
    if (PAGO.includes(s)) return "pago";
    if (PENDENTE.includes(s)) {
      if (!mp) return "whatsapp";
      if (statusUrl && FALHA.includes(statusUrl)) return "falhou";
      return "pendente";
    }
    return mp ? "pago" : "whatsapp";
  }
  if (statusUrl) {
    if (PAGO.includes(statusUrl)) return "pago";
    if (PENDENTE.includes(statusUrl)) return "pendente";
    if (FALHA.includes(statusUrl)) return "falhou";
  }
  return "whatsapp";
}

export default async function ConfirmacaoPage({
  searchParams,
}: { searchParams: Promise<Params> }) {
  const sp = await searchParams;

  // Código pode vir em ?pedido= (nosso) ou em ?external_reference=smokeshop_<id> (do Mercado Pago).
  const ref = sp.pedido ?? sp.external_reference ?? "";
  const statusUrl = sp.status ?? sp.collection_status ?? null;

  // Consulta o banco direto, sem passar por fetch na própria API.
  let pedido: PedidoPublico | null = null;
  if (ref) {
    try {
      pedido = await buscarPedidoPublico(ref);
    } catch (err) {
      console.error("Erro ao buscar pedido na confirmação:", err);
    }
  }

  const tela = decidirTela(pedido, statusUrl);
  const falhou = tela === "falhou";
  const pago = tela === "pago";
  const pendente = tela === "pendente";
  const code = pedido?.code ?? null;

  const titulo = falhou
    ? "Pagamento não concluído"
    : pago
      ? "Pagamento aprovado"
      : pendente
        ? "Pagamento em análise"
        : "Pedido registrado";
  const texto = falhou
    ? "Não conseguimos concluir o pagamento. Nada foi cobrado. Sua sacola continua guardada, é só tentar de novo."
    : pago
      ? "Recebemos o seu pedido. Em breve a gente entra em contato para combinar a entrega."
      : pendente
        ? "Seu pedido foi registrado e está aguardando a confirmação do pagamento. Esta tela atualiza sozinha."
        : "Falta só enviar a mensagem que abriu no WhatsApp. Por lá combinamos o pagamento e a entrega.";
  const passos = falhou ? [] : pago ? PASSOS_PAGO : pendente ? PASSOS_PENDENTE : PASSOS_WHATSAPP;

  // Carimbo muda de texto e cor conforme a situação
  const carimbo = falhou
    ? { linhas: ["NÃO", "CONCLUÍDO"], cor: "#dc2626" }
    : pago
      ? { linhas: ["PAGAMENTO", "APROVADO"], cor: "#16a34a" }
      : pendente
        ? { linhas: ["EM", "ANÁLISE"], cor: "#d97706" }
        : { linhas: ["PEDIDO", "REGISTRADO"], cor: "#2563eb" };

  const nomeAssinatura = pedido?.customerName ?? null;

  return (
  <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 py-10 text-center">
    <style>{`
      @keyframes carimbo-in {
        0% { transform: rotate(-14deg) scale(2.2); opacity: 0; }
        60% { transform: rotate(-14deg) scale(0.92); opacity: 1; }
        100% { transform: rotate(-14deg) scale(1); opacity: 0.92; }
      }
      .carimbo { animation: carimbo-in .5s .25s ease-out both; }
      @media (prefers-reduced-motion: reduce) { .carimbo { animation: none; opacity: .92; transform: rotate(-14deg); } }
    `}</style>

    {!falhou && <ClearCartOnMount />}
    {pendente && <PedidoStatusPoller />}
    <span aria-hidden="true" className="sticker mb-6 size-20 text-4xl">{falhou ? "!" : "✓"}</span>
    <h1 className="text-3xl sm:text-4xl"><span className="sec-title">{titulo}</span></h1>
    {code && !falhou && (
      <p className="mt-5 inline-block rounded-md border-[3px] border-dashed border-ink bg-bg-soft px-4 py-1 text-lg">
        Código do pedido <strong className="font-display text-xl tracking-wider">#{code}</strong>
      </p>
    )}
    {!falhou && pedido?.customerName && (
      <p className="mt-2 text-sm text-muted">Cliente: {pedido.customerName}</p>
    )}
    {!falhou && pedido?.shippingAddress && (
      <p className="mt-1 text-sm text-muted">{pedido.shippingAddress}</p>
    )}
    <p className="mt-5 text-xl text-muted">{texto}</p>
    {passos.length > 0 && (
      <ol className="mt-8 w-full space-y-3 text-left text-lg">
        {passos.map((p, i) => (
          <li key={p} className="card flex items-center gap-4 p-4">
            <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full border-[3px] border-ink bg-sun font-display">
              {i + 1}
            </span>
            {p}
          </li>
        ))}
      </ol>
    )}
    {falhou ? (
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/checkout" className="btn-primary">Tentar pagar de novo</Link>
        <Link href="/carrinho" className="btn-secondary">Voltar para a sacola</Link>
      </div>
    ) : (
      <>
        <div className="carimbo pointer-events-none mt-8 inline-block">
          <svg width="150" height="150" viewBox="0 0 150 150" fill="none">
            <circle cx="75" cy="75" r="70" stroke={carimbo.cor} strokeWidth="6" />
            <circle cx="75" cy="75" r="58" stroke={carimbo.cor} strokeWidth="2.5" strokeDasharray="5 5" />
            <polygon points="75.0,29.0 78.8,38.7 89.3,39.4 81.2,46.0 83.8,56.1 75.0,50.5 66.2,56.1 68.8,46.0 60.7,39.4 71.2,38.7" fill={carimbo.cor} />
            <text x="75" y="84" textAnchor="middle" fontSize="15" fontWeight="900" fill={carimbo.cor} fontFamily="Impact, 'Arial Black', sans-serif" letterSpacing="1">
              {carimbo.linhas[0]}
            </text>
            <text x="75" y="104" textAnchor="middle" fontSize="15" fontWeight="900" fill={carimbo.cor} fontFamily="Impact, 'Arial Black', sans-serif" letterSpacing="1">
              {carimbo.linhas[1]}
            </text>
            <text x="75" y="125" textAnchor="middle" fontSize="9" fontWeight="700" fill={carimbo.cor} letterSpacing="3">
              SMOKESHOP
            </text>
          </svg>
        </div>
        <Link href="/" className="btn-primary mt-6">Voltar para a loja</Link>
      </>
    )}
  </div>
  );
}
