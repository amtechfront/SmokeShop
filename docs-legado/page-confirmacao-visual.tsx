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
    <div className="mx-auto max-w-xl px-4 py-10">
      <style>{`
        @keyframes carimbo-in {
          0% { transform: rotate(-14deg) scale(2.2); opacity: 0; }
          60% { transform: rotate(-14deg) scale(0.92); opacity: 1; }
          100% { transform: rotate(-14deg) scale(1); opacity: 0.92; }
        }
        .carimbo { animation: carimbo-in .5s .25s ease-out both; }
        @media (prefers-reduced-motion: reduce) { .carimbo { animation: none; opacity: .92; transform: rotate(-14deg); } }
      `}</style>

      {/* Só esvazia a sacola quando o pedido de fato foi registrado */}
      {!falhou && <ClearCartOnMount />}
      {pendente && <PedidoStatusPoller />}

      {/* Folha do contrato */}
      <article className="relative -rotate-1 rounded-lg border-[3px] border-ink bg-bg-soft p-6 pb-10 text-left shadow-[7px_7px_0_0_#1a1a1a] sm:p-8 sm:pb-12">
        {/* Furinhos de papel no topo */}
        <div aria-hidden="true" className="absolute left-1/2 top-2 flex -translate-x-1/2 gap-3">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-3 rounded-full border-[3px] border-ink bg-bg" />
          ))}
        </div>

        <p className="mt-4 text-center font-display text-xs uppercase tracking-[0.3em] text-muted">
          Contrato de compra
        </p>
        <h1 className="mt-2 text-center text-3xl sm:text-4xl">
          <span className="sec-title">{titulo}</span>
        </h1>

        <div className="my-5 border-t-[3px] border-dashed border-ink" />

        <p className="text-lg text-muted">{texto}</p>

        {/* Campos do contrato */}
        {!falhou && (code || nomeAssinatura || pedido?.shippingAddress) && (
          <dl className="mt-6 space-y-3">
            {code && (
              <div className="flex flex-wrap items-baseline gap-x-3 border-b-2 border-dotted border-ink pb-1">
                <dt className="text-sm uppercase tracking-wider text-muted">Código do pedido</dt>
                <dd className="font-display text-xl tracking-wider">#{code}</dd>
              </div>
            )}
            {nomeAssinatura && (
              <div className="flex flex-wrap items-baseline gap-x-3 border-b-2 border-dotted border-ink pb-1">
                <dt className="text-sm uppercase tracking-wider text-muted">Cliente</dt>
                <dd className="text-lg">{nomeAssinatura}</dd>
              </div>
            )}
            {pedido?.shippingAddress && (
              <div className="border-b-2 border-dotted border-ink pb-1">
                <dt className="text-sm uppercase tracking-wider text-muted">Entrega em</dt>
                <dd className="text-lg">{pedido.shippingAddress}</dd>
              </div>
            )}
          </dl>
        )}

        {/* Cláusulas */}
        {passos.length > 0 && (
          <ol className="mt-6 space-y-2 text-lg">
            {passos.map((p, i) => (
              <li key={p} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border-[3px] border-ink bg-sun font-display text-sm"
                >
                  {i + 1}
                </span>
                <span>{p}</span>
              </li>
            ))}
          </ol>
        )}

        {/* Agradecimento */}
        {!falhou && (
          <p className="mt-6 text-center text-lg">
            Agradecemos pela sua confiança. Esperamos te encontrar novamente em breve.
          </p>
        )}

        {/* Linha de assinatura */}
        <div className="mt-10 max-w-[60%]">
          <p
            className="min-h-9 border-b-[3px] border-ink px-1 pb-1 text-2xl italic"
            style={{ fontFamily: "'Brush Script MT', 'Segoe Script', cursive" }}
          >
            {!falhou ? nomeAssinatura : ""}
          </p>
          <p className="mt-1 text-xs uppercase tracking-wider text-muted">
            {falhou ? "Sem assinatura" : "Assinatura do cliente"}
          </p>
        </div>

        {/* Carimbo / selo */}
        <div
          className="carimbo pointer-events-none absolute bottom-4 right-3 sm:bottom-6 sm:right-6"
          role="img"
          aria-label={carimbo.linhas.join(" ")}
        >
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
      </article>

      {/* Botões */}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {falhou ? (
          <>
            <Link href="/checkout" className="btn-primary">Tentar pagar de novo</Link>
            <Link href="/carrinho" className="btn-secondary">Voltar para a sacola</Link>
          </>
        ) : (
          <Link href="/" className="btn-primary">Voltar para a loja</Link>
        )}
      </div>
    </div>
  );
}
