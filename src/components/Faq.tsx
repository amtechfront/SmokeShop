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
    <section id="duvidas" className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20">
      <h2 className="text-3xl font-extrabold text-center mb-12">Perguntas frequentes</h2>
      <div className="space-y-4">
        {faqs.map(({ q, a }, i) => (
          <div key={i} className="border border-terra/30 rounded p-5">
            <h3 className="font-bold text-ink mb-2">{q}</h3>
            <p className="text-ink-muted">{a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
