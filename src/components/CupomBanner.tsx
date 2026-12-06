import { getConfig } from "@/lib/stats";
import { formatBRL } from "@/lib/format";

export default async function CupomBanner() {
  const config = await getConfig();
  const codigo = config.coupon_code ?? "PRIMEIRACOMPRA";
  const desconto = Number(config.coupon_discount ?? 5);
  const min = Number(config.coupon_min_subtotal ?? 10000) / 100;

  return (
    <section id="cupom" className="mx-auto max-w-6xl px-5 py-6 sm:px-6 sm:py-10 border-[4px] border-ink bg-sun rounded-xl">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-0">
        <div className="text-center sm:text-left">
          <h2 className="text-2xl font-extrabold text-ink mb-1">Cupom de primeira compra</h2>
          <p className="text-lg text-ink font-bold">
            {desconto}% OFF acima de R$ {min.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="text-center sm:text-left mt-4 sm:mt-0">
          <span className="inline-block px-4 py-2 rounded border-2 border-ink bg-ink text-paper font-extrabold text-lg tracking-widest uppercase">
            {codigo}
          </span>
        </div>
      </div>
    </section>
  );
}
