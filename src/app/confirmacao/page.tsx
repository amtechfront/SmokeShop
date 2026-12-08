import Link from "next/link";
import { ClearCartOnMount } from "@/components/ClearCartOnMount";

type Params = {
  pedido?: string;
  status?: string;
  collection_status?: string;
  external_reference?: string;
};

interface PedidoRemoto {
  id: string;
  code: string;
  status: string;
  customerName: string | null;
  customerPhone: string | null;
  customerEmail: string | null;
  shippingAddress: string | null;
  totalCents: number;
  paidAt: string | null;
  channel: string;
  createdAt: string;
}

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

async function buscarPedidoPorCodigo(code: string): Promise<PedidoRemoto | null> {
  try {
    const r = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL ?? ""}/api/pedido/${code}`, {
      cache: "no-store",
    });
    if (!r.ok) return null;
    return (await r.json()) as PedidoRemoto;
  } catch {
    return null;
  }
}

export default async function ConfirmacaoPage({
  searchParams,
}: { searchParams: Promise<Params> }) {
  const sp = await searchParams;

  // O Mercado Pago devolve o cliente com ?status=... e o external_reference (smokeshop_<código>)
  const ref = (sp.external_reference ?? "").replace(/^smokeshop_/, "");
  const raw = sp.pedido ?? ref;
  const code = raw && /^[A-Z0-9]{6}$/.test(raw) ? raw : null;
  const statusUrl = sp.status ?? sp.collection_status ?? null;

  // Se não veio status na URL do Mercado Pago, mas temos o código do pedido,
  // consultamos o servidor para saber o status real.
  let pedido: PedidoRemoto | null = null;
  if (!statusUrl && code) {
    pedido = await buscarPedidoPorCodigo(code);
  } else if (statusUrl && code) {
    pedido = {
      id: "",
      code,
      status: statusUrl,
      customerName: null,
      customerPhone: null,
      customerEmail: null,
      shippingAddress: null,
      totalCents: 0,
      paidAt: null,
      channel: "",
      createdAt: "",
    };
  }

  // Usa o status do servidor se disponível, senão o da URL
  const status = pedido?.status ?? statusUrl ?? null;

  const falhou =
    status === "failure" ||
    status === "rejected" ||
    status === "null" ||
    status === "cancelado";
  const pendente =
    status === "pending" ||
    status === "in_process" ||
    status === "aguardando_pagamento";
  const pago = status === "approved" || status === "pagamento_confirmado";

  const titulo = falhou ? "Pagamento não concluído" : pago ? "Pagamento aprovado" : pendente ? "Pagamento em análise" : "Pedido registrado";
  const texto = falhou
    ? "Não conseguimos concluir o pagamento. Nada foi cobrado. Sua sacola continua guardada, é só tentar de novo."
    : pago
      ? "Recebemos o seu pedido. Em breve a gente entra em contato para combinar a entrega."
      : pendente
        ? "Seu pedido foi registrado e está aguardando a confirmação do pagamento."
        : "Falta só enviar a mensagem que abriu no WhatsApp. Por lá combinamos o pagamento e a entrega.";
  const passos = falhou ? [] : pago ? PASSOS_PAGO : pendente ? PASSOS_PENDENTE : PASSOS_WHATSAPP;

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 py-10 text-center">
      {/* Só esvazia a sacola quando o pedido de fato foi registrado */}
      {!falhou && <ClearCartOnMount />}
      <span aria-hidden="true" className="sticker mb-6 size-20 text-4xl">{falhou ? "!" : "✓"}</span>
      <h1 className="text-3xl sm:text-4xl"><span className="sec-title">{titulo}</span></h1>
      {code && !falhou && (
        <p className="mt-5 inline-block rounded-md border-[3px] border-dashed border-ink bg-bg-soft px-4 py-1 text-lg">
          Código do pedido <strong className="font-display text-xl tracking-wider">#{code}</strong>
        </p>
      )}
      {pedido?.customerName && (
        <p className="mt-2 text-sm text-muted">Cliente: {pedido.customerName}</p>
      )}
      {pedido?.shippingAddress && (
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
