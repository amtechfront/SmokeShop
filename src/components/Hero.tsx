export function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:px-6 text-center wrap">
      <span className="inline-block mb-4 px-3 py-1 rounded-full bg-folha-100 text-folha-700 text-xs font-semibold tracking-wide uppercase">
        Tabacaria Roots
      </span>
      <h1 className="text-5xl font-extrabold sm:text-6xl tracking-tight mb-6">Produtos com alma de terra</h1>
      <p className="mt-4 max-w-2xl mx-auto text-xl text-ink-muted leading-relaxed">
        Sedas, piteiras, dichavadores, isqueiros e acessórios feitos para durar. Tradição e qualidade em cada detalhe.
      </p>
      <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
        <a href="/#disponiveis" className="neon-btn px-6 py-3 text-base">
          Ver produtos
        </a>
        <a href="/carrinho" className="ghost-btn px-6 py-3 text-base">
          Sacola
        </a>
      </div>
    </section>
  );
}
