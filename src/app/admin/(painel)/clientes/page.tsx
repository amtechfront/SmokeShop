import Link from "next/link";

export default async function ClientesPage() {
  return (
    <>
      <h1 className="text-2xl font-extrabold">Clientes</h1>
      <p className="mt-2 text-xl text-muted">Histórico de compras e contato direto.</p>

      <div className="mt-6 card p-6">
        <p className="text-muted">Nenhum cliente cadastrado ainda. Os clientes aparecem aqui após a primeira compra pelo WhatsApp ou checkout.</p>
      </div>

      <p className="mt-6 text-muted">
        <Link href="/admin" className="font-semibold underline underline-offset-4 hover:text-leaf">← Voltar ao painel</Link>
      </p>
    </>
  );
}
