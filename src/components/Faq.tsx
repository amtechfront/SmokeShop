export function Faq() {
  const faqs = [
    {
      q: "Como faço uma compra?",
      a: "Escolha os produtos, monte a sacola e finalize pelo WhatsApp ou pelo Mercado Pago (Pix ou cartão). Em seguida, confirmamos o pagamento e combinamos a entrega com você.",
    },
    {
      q: "Como o frete é calculado?",
      a: "O frete é calculado pelo seu CEP no checkout. Temos faixas por região e frete grátis acima de R$ 299,00.",
    },
    {
      q: "Vocês vendem para menores de 18 anos?",
      a: "Não. A loja é restrita a maiores de 18 anos. Você confirma a maioridade antes de navegar pelos produtos.",
    },
    {
      q: "Posso pagar pelo WhatsApp?",
      a: "Sim. Você pode finalizar o pedido pelo WhatsApp e combinar o pagamento diretamente com a loja, sem precisar de cartão.",
    },
    {
      q: "Vocês entregam em todo o Brasil?",
      a: "Sim. Enviamos de norte a sul. O valor e o prazo dependem da sua região e aparecem no checkout depois de informar o CEP.",
    },
  ];

  return (
    <section id="duvidas" className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20 bg-ink/5 border-[4px] border-ink rounded-xl">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-extrabold text-ink mb-4">Perguntas frequentes</h2>
        <p className="text-lg text-ink-muted">Tudo que você precisa saber antes de pedir.</p>
      </div>
      <div className="space-y-3">
        {faqs.map(({ q, a }, i) => (
          <div
            key={i}
            className="group relative flex items-start gap-4 border-2 border-ink bg-paper rounded-lg p-5 duration-100 hover:translate-y-[-2px] hover:shadow-[6px_6px_0_var(--ink)] active:translate-y-[2px] active:shadow-[1px_1px_0_var(--ink)]"
          >
            <span className="flex shrink-0 items-center justify-center w-8 h-8 rounded-full border-2 border-ink bg-ink text-paper font-extrabold text-sm">
              {i + 1}
            </span>
            <div>
              <h3 className="font-bold text-terra-800 mb-1">{q}</h3>
              <p className="text-ink text-sm leading-relaxed">{a}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
