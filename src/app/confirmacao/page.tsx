import Link from "next/link";
import { ClearCartOnMount } from "@/components/ClearCartOnMount";

const PASSOS = [
  "Envie a mensagem do pedido no WhatsApp.",
  "Confirmamos o pagamento e separamos os produtos.",
  "Combinamos a entrega com você.",
];

export default async function ConfirmacaoPage({ searchParams }: { searchParams: Promise<{ pedido?: string }> }) {
  const { pedido } = await searchParams;
  const code = pedido && /^[A-Z0-9]{6}$/.test(pedido) ? pedido : null;

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 py-10 text-center">
      <ClearCartOnMount />
      {code && <p className="text-lg text-muted">Pedido <strong className="text-text">#{code}</strong></p>}
      <h1 className="accent-text mt-2 text-3xl font-extrabold">Pedido registrado</h1>
      <p className="mt-4 text-xl text-muted">Falta só enviar a mensagem que abriu no WhatsApp. Por lá combinamos o pagamento e a entrega.</p>
      <ol className="mt-8 w-full space-y-2 text-left text-lg">
        {PASSOS.map((p, i) => (
          <li key={p} className="card p-4">{i + 1}. {p}</li>
        ))}
      </ol>
      <Link href="/" className="btn-primary mt-8">Voltar para a loja</Link>
    </div>
  );
}
