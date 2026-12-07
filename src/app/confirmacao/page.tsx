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
      <span aria-hidden="true" className="sticker mb-6 size-20 text-4xl">✓</span>
      <h1 className="text-3xl sm:text-4xl"><span className="sec-title">Pedido registrado</span></h1>
      {code && (
        <p className="mt-5 inline-block rounded-md border-[3px] border-dashed border-ink bg-bg-soft px-4 py-1 text-lg">
          Código do pedido <strong className="font-display text-xl tracking-wider">#{code}</strong>
        </p>
      )}
      <p className="mt-5 text-xl text-muted">Falta só enviar a mensagem que abriu no WhatsApp. Por lá combinamos o pagamento e a entrega.</p>
      <ol className="mt-8 w-full space-y-3 text-left text-lg">
        {PASSOS.map((p, i) => (
          <li key={p} className="card flex items-center gap-4 p-4">
            <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full border-[3px] border-ink bg-sun font-display">
              {i + 1}
            </span>
            {p}
          </li>
        ))}
      </ol>
      <Link href="/" className="btn-primary mt-8">Voltar para a loja</Link>
    </div>
  );
}
