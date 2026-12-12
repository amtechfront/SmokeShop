import Link from "next/link";
import { SectionTitle } from "@/components/SectionTitle";

const DEFAULT_STEPS = [
  {
    n: "1",
    title: "Escolha na loja",
    text: "Navegue pelo catálogo de sedas, filtros, piteiras e acessórios e coloque o que quiser na sacola.",
    color: "#f2b705",
    tag: "Catálogo",
    icon: "🛍️",
  },
  {
    n: "2",
    title: "Feche o pedido",
    text: "Peça pelo WhatsApp com código pronto ou pague com Mercado Pago. Cupom de desconto vale no carrinho.",
    color: "#2f9e4f",
    tag: "Pagamento",
    icon: "💬",
  },
  {
    n: "3",
    title: "Receba em casa",
    text: "Frete para todos os CEPs do Brasil, entrega combinada com você. Maiores de 18 anos.",
    color: "#e09f3e",
    tag: "Entrega",
    icon: "📦",
  },
];

// No celular o aviso de maioridade já aparece no topo e no rodapé; aqui ele só fica no desktop.
const semMaioridade = (t: string) => t.replace(/\s*Maiores de 18 anos\.?\s*$/i, "");

export function HowItWorks({
  steps = DEFAULT_STEPS,
  ageGateEnabled = true,
  howItWorksStep3Text = "Frete para todos os CEPs do Brasil, entrega combinada com você. Maiores de 18 anos.",
}: {
  steps?: typeof DEFAULT_STEPS;
  ageGateEnabled?: boolean;
  howItWorksStep3Text?: string;
}) {
  const step3 = ageGateEnabled
    ? { ...steps[2], text: howItWorksStep3Text }
    : { ...steps[2], text: steps[2].text.replace(" Maiores de 18 anos.", "") };
  const itens = [steps[0], steps[1], step3];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-5 sm:px-6">
      <div className="flex flex-1 flex-col justify-center">
        <div className="mb-6 sm:mb-10">
          <SectionTitle kicker="Simples assim" title="Como funciona" subtitle="Três passos simples da escolha até a entrega." />
        </div>
        <ol className="grid gap-7 sm:gap-8 md:grid-cols-3">
          {itens.map((s, i) => (
            <li key={s.n} className="relative">
              <div className="card group flex h-full flex-col justify-between p-4 pt-9 sm:p-8 sm:pt-12 md:min-h-[260px] lg:min-h-[300px]">
                {/* Selo numerado pendurado na borda do cartão */}
                <span
                  aria-hidden="true"
                  className="absolute -top-5 left-6 grid size-14 -rotate-6 place-items-center rounded-full border-[3px] border-ink font-display text-3xl text-ink shadow-[3px_3px_0_var(--ink)]"
                  style={{ backgroundColor: s.color }}
                >
                  {s.n}
                </span>
                <span aria-hidden="true" className="absolute right-5 top-4 text-3xl">{s.icon}</span>
                <div className="flex-1">
                  <h3 className="text-xl sm:text-2xl">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted sm:mt-4 sm:text-base">
                    {semMaioridade(s.text) !== s.text ? (
                      <>
                        <span className="md:hidden">{semMaioridade(s.text)}</span>
                        <span className="hidden md:inline">{s.text}</span>
                      </>
                    ) : (
                      s.text
                    )}
                  </p>
                </div>
                <span className="mt-4 hidden rounded-full border-[3px] border-ink bg-sun px-3 py-1 text-xs font-bold uppercase text-ink sm:mt-6 sm:inline-block">
                  {s.tag}
                </span>
              </div>
              {/* Seta tracejada ligando os passos (só no desktop) */}
              {i < itens.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-7 top-1/2 hidden w-6 -translate-y-1/2 border-t-[3px] border-dashed border-ink after:absolute after:-right-1 after:-top-[7px] after:text-lg after:leading-none after:content-['▸'] md:block"
                />
              )}
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-auto pt-6 sm:pt-12">
        <Link href="/monte-seu-kit" className="btn-primary">
          Monte seu kit →
        </Link>
      </div>
    </div>
  );
}

export default HowItWorks;
