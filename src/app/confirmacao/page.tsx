import Link from "next/link";
import { ClearCartOnMount } from "@/components/ClearCartOnMount";
import { PedidoStatusPoller } from "@/components/PedidoStatusPoller";
import { buscarPedidoPublico, type PedidoPublico } from "@/lib/pedido-publico";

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
  "Pagamento confirmado pelo Mercado Pago.",
  "Entrega combinada com você.",
  "Assim que for enviado, você será avisado.",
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
  // O Mercado Pago pode enviar o mesmo parâmetro duas vezes; normaliza para string.
  const refRaw = sp.pedido ?? sp.external_reference ?? "";
  const ref = Array.isArray(refRaw) ? String(refRaw[0]) : String(refRaw);
  const statusRaw = sp.status ?? sp.collection_status ?? null;
  // O Mercado Pago pode enviar o mesmo parâmetro duas vezes na URL,
  // o que faz o Next.js devolver um array. Normaliza para string.
  const statusUrl = Array.isArray(statusRaw) ? String(statusRaw[0]) : String(statusRaw);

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
      ? "Pagamento aprovado!"
      : pendente
        ? "Pagamento em análise"
        : "Pedido registrado";
  const texto = falhou
    ? "Não conseguimos concluir o pagamento. Nada foi cobrado. Sua sacola continua guardada, é só tentar de novo."
    : pago
      ? "Seu pedido foi recebido com sucesso. Em breve ele será preparado para entrega."
      : pendente
        ? "Seu pedido foi registrado e está aguardando a confirmação do pagamento. Esta tela atualiza sozinha."
        : "Falta só enviar a mensagem que abriu no WhatsApp. Por lá combinamos o pagamento e a entrega.";
  const passos = falhou ? [] : pago ? PASSOS_PAGO : pendente ? PASSOS_PENDENTE : PASSOS_WHATSAPP;

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 py-10 text-center">
      {/* Só esvazia a sacola quando o pedido de fato foi registrado */}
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
        <Link href="/" className="btn-primary mt-8">Voltar para a loja</Link>
      )}
    </div>
  );
}
