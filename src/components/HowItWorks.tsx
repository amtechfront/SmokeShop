import { SectionTitle } from "@/components/SectionTitle";

const STEPS = [
  { n: "1", title: "Escolha os produtos", text: "Veja as sedas, os filtros e os acessórios e coloque o que quiser na sacola.", color: "#f2b705", icon: "🛍️" },
  { n: "2", title: "Peça pelo WhatsApp", text: "Na sacola, toque em pedir pelo WhatsApp. O pedido já sai pronto, com um código.", color: "#2f9e4f", icon: "💬" },
  { n: "3", title: "Combine e receba", text: "A gente confirma o pagamento, separa o pedido e combina a entrega com você.", color: "#f2b705", icon: "📦" },
];

export function HowItWorks() {
  return (
    <section id="como-funciona" className="mx-auto max-w-6xl px-5 py-14 sm:px-6">
      <SectionTitle kicker="Simples assim" title="Como funciona" />
      <ol className="mt-10 grid gap-8 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.n} className="relative">
            <div className="card h-full p-6 pt-9">
              {/* Selo numerado pendurado na borda do cartão */}
              <span
                aria-hidden="true"
                className="absolute -top-5 left-6 grid size-14 -rotate-6 place-items-center rounded-full border-[3px] border-ink font-display text-3xl text-ink shadow-[3px_3px_0_var(--ink)]"
                style={{ backgroundColor: s.color }}
              >
                {s.n}
              </span>
              <span aria-hidden="true" className="absolute right-5 top-4 text-3xl">{s.icon}</span>
              <h3 className="text-xl">{s.title}</h3>
              <p className="mt-2 text-muted">{s.text}</p>
            </div>
            {/* Seta tracejada ligando os passos (só no desktop) */}
            {i < STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute -right-7 top-1/2 hidden w-6 -translate-y-1/2 border-t-[3px] border-dashed border-ink after:absolute after:-right-1 after:-top-[7px] after:text-lg after:leading-none after:content-['▸'] md:block"
              />
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

export default HowItWorks;
