import { setConfigAction } from "@/app/admin/actions";
import { getConfig } from "@/lib/stats";
import { formatBRL } from "@/lib/format";
import Link from "next/link";

export default async function ConfigPage({ searchParams }: { searchParams: Promise<{ salvo?: string; erro?: string }> }) {
  const { salvo, erro } = await searchParams;
  const config = await getConfig();

  return (
    <>
      <h1 className="text-2xl font-extrabold">Configurações da loja</h1>
      <p className="mt-2 text-xl text-muted">Altere o texto da hero, cupom de desconto e outras opções públicas da loja.</p>
      {erro && <p role="alert" className="alert mt-6">Chave inválida.</p>}
      {salvo && <p role="status" className="alert alert-ok mt-3">Salvo: {salvo}.</p>}

      <section className="card mt-8 p-6">
        <h2 className="text-base font-bold mb-4">Texto da hero (página inicial)</h2>
        <form action={setConfigAction} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <label htmlFor="hero-title" className="text-muted">Título da hero</label>
            <input
              id="hero-title"
              name="key"
              defaultValue="hero_title"
              hidden
            />
            <input
              id="hero-title-value"
              name="value"
              defaultValue={config.hero_title ?? ""}
              className="input mt-1"
              placeholder="Tudo pro seu rolê, com alma roots."
            />
          </div>
          <button type="submit" className="btn-primary">Salvar título</button>
        </form>

        <form action={setConfigAction} className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <label htmlFor="hero-subtitle" className="text-muted">Subtítulo da hero</label>
            <input
              id="hero-subtitle-key"
              name="key"
              defaultValue="hero_subtitle"
              hidden
            />
            <input
              id="hero-subtitle-value"
              name="value"
              defaultValue={config.hero_subtitle ?? ""}
              className="input mt-1"
              placeholder="Escolha os produtos, monte a sacola e peça pelo WhatsApp."
            />
          </div>
          <button type="submit" className="btn-primary">Salvar subtítulo</button>
        </form>
      </section>

      <section className="card mt-8 p-6">
        <h2 className="text-base font-bold mb-4">Cupom de desconto</h2>
        <p className="text-muted mb-4">O cupom é aplicado no checkout quando o cliente digita o código. O desconto vale apenas acima do subtotal mínimo.</p>

        <form action={setConfigAction} className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <div>
            <label htmlFor="coupon-code" className="text-muted">Código do cupom</label>
            <input
              id="coupon-code-key"
              name="key"
              defaultValue="coupon_code"
              hidden
            />
            <input
              id="coupon-code-value"
              name="value"
              defaultValue={config.coupon_code ?? "PRIMEIRACOMPRA"}
              className="input mt-1"
              placeholder="PRIMEIRACOMPRA"
            />
          </div>
          <div>
            <label htmlFor="coupon-discount" className="text-muted">Desconto (%)</label>
            <input
              id="coupon-discount-key"
              name="key"
              defaultValue="coupon_discount"
              hidden
            />
            <input
              id="coupon-discount-value"
              name="value"
              type="number"
              min="0"
              max="100"
              defaultValue={config.coupon_discount ?? "5"}
              className="input mt-1"
            />
          </div>
          <div>
            <label htmlFor="coupon-min" className="text-muted">Subtotal mínimo (R$)</label>
            <input
              id="coupon-min-key"
              name="key"
              defaultValue="coupon_min_subtotal"
              hidden
            />
            <input
              id="coupon-min-value"
              name="value"
              inputMode="decimal"
              defaultValue={config.coupon_min_subtotal ? (Number(config.coupon_min_subtotal) / 100).toFixed(2) : "100,00"}
              className="input mt-1"
            />
          </div>
          <button type="submit" className="btn-primary">Salvar cupom</button>
        </form>
      </section>

      <p className="mt-6 text-muted">
        <Link href="/admin/produtos" className="font-semibold underline underline-offset-4 hover:text-leaf">← Voltar para os produtos</Link>
      </p>
    </>
  );
}
