const STEPS = [
  { n: "1", title: "Escolha os produtos", text: "Veja as sedas, os filtros e os acessórios e coloque o que quiser na sacola.", color: "#f2b705" },
  { n: "2", title: "Peça pelo WhatsApp", text: "Na sacola, toque em pedir pelo WhatsApp. O pedido já sai pronto, com um código.", color: "#2f9e4f" },
  { n: "3", title: "Combine e receba", text: "A gente confirma o pagamento, separa o pedido e combina a entrega com você.", color: "#d7352b" },
];

export function HowItWorks() {
  return (
    <section id="como-funciona" className="mx-auto max-w-6xl px-5 py-14 sm:px-6">
      <h2 className="text-3xl sm:text-4xl">Como funciona</h2>
      <ol className="mt-8 grid gap-6 md:grid-cols-3">
        {STEPS.map((s) => (
          <li key={s.n} className="card p-6">
            <span
              aria-hidden="true"
              className="grid h-14 w-14 place-items-center rounded-full border-[3px] border-ink font-display text-3xl text-ink"
              style={{ backgroundColor: s.color }}
            >
              {s.n}
            </span>
            <h3 className="mt-4 text-xl">{s.title}</h3>
            <p className="mt-2 text-muted">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default HowItWorks;
