import Link from "next/link";
import { ClearCartOnMount } from "@/components/ClearCartOnMount";

const TEXTOS: Record<string, { titulo: string; texto: string; passos: string[] }> = {
  approved: {
    titulo: "Pagamento aprovado",
    texto: "Obrigado pela compra! Vamos começar a preparar o seu pedido.",
    passos: ["O Mercado Pago confirmou o pagamento.", "Preparamos o seu pedido com cuidado.", "Enviamos para o endereço informado no pagamento."],
  },
  pending: {
    titulo: "Aguardando o pagamento",
    texto: "Seu pedido foi criado. Assim que o pagamento for confirmado pelo Mercado Pago, começamos a preparação.",
    passos: ["O Mercado Pago confirma o pagamento.", "Preparamos o seu pedido com cuidado.", "Enviamos para o endereço informado no pagamento."],
  },
  whatsapp: {
    titulo: "Pedido registrado",
    texto: "Falta só enviar a mensagem que abriu no WhatsApp. Por lá combinamos o pagamento e a entrega.",
    passos: ["Envie a mensagem do pedido no WhatsApp.", "Combinamos o pagamento e a entrega com você.", "Preparamos e enviamos o seu pedido."],
  },
};

const FALLBACK = TEXTOS.pending;

export default async function ConfirmacaoPage({ searchParams }: { searchParams: Promise<{ status?: string; pedido?: string; canal?: string }> }) {
  const { status, pedido, canal } = await searchParams;
  const key = canal === "whatsapp" ? "whatsapp" : status ?? "";
  const msg = TEXTOS[key] ?? FALLBACK;
  const code = pedido && /^[A-Z0-9]{6}$/.test(pedido) ? pedido : null;

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 py-16 text-center wrap">
      <ClearCartOnMount />
      {code && <p className="text-lg text-ink-muted mb-4">Pedido <strong className="text-terra-800">#{code}</strong></p>}
      <h1 className="text-3xl font-extrabold mb-4">{msg.titulo}</h1>
      <p className="mt-4 text-xl text-ink-muted leading-relaxed">{msg.texto}</p>
      <ol className="mt-10 w-full space-y-4 text-left text-lg">
        {msg.passos.map((p, i) => (
          <li key={p} className="hud p-5">{i + 1}. {p}</li>
        ))}
      </ol>
      <Link href="/" className="neon-btn mt-10">
        Voltar para a loja
      </Link>
    </div>
  );
}
