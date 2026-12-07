"use client";

import { useState, useCallback, useEffect } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SectionTitle } from "@/components/SectionTitle";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    id: "kit",
    question: "Como funciona o Monte o seu kit?",
    answer:
      "No Monte o seu kit você escolhe os produtos que quer (seda, filtro, isqueiro, piteira e outros acessórios) e monta a sua sacola personalizada. Quando chegar ao valor do desconto ou brinde válido para o seu estado, o benefício é aplicado automaticamente. Atenção: os descontos do kit não acumulam com cupons de desconto extras — valide qual oferece mais vantagem antes de finalizar o pedido.",
  },
  {
    id: "frete",
    question: "Como é o cálculo de frete e o prazo de entrega?",
    answer:
      "O frete é calculado pelo seu CEP no checkout, com base nas faixas de região (Norte, Nordeste, Centro-Oeste, Sudeste, Sul). O prazo varia conforme a região e a transportadora. Em compras dentro do estado quando aplicável, o frete pode ser grátis — confira a regra no carrinho antes de finalizar. O pagamento é feito pelo Mercado Pago (Pix ou Cartão) e o rastreio é liberado após o envio.",
  },
  {
    id: "pagamento",
    question: "Posso pagar com Pix ou Cartão?",
    answer:
      "Sim. O pagamento é processado pelo Mercado Pago, aceitando Pix à vista ou cartão de crédito (com parcelamento, quando disponível). Após a confirmação do pagamento, seu pedido entra em produção e você recebe o código de rastreio por e-mail/WhatsApp.",
  },
  {
    id: "idade",
    question: "Preciso ter 18 anos para comprar?",
    answer:
      "Sim. Este site vende produtos de tabacaria e o acesso é restrito a maiores de 18 anos. Na primeira visita, você é perguntado se tem 18 anos ou mais. Se não tiver, não poderá navegar pela loja nem finalizar compras.",
  },
  {
    id: "estoque",
    question: "O que acontece se um produto esgotar enquanto estou comprando?",
    answer:
      "O estoque é atualizado em tempo real. Se um produto esgotar enquanto você preenche a sacola, ele será removido automaticamente no checkout e você será avisado. Produtos com estoque baixo (últimas unidades) são sinalizados com o selo “Últimas X”.",
  },
  {
    id: "trocas",
    question: "Posso trocar ou devolver um produto?",
    answer:
      "Sim. Você tem 30 dias para solicitar a primeira troca, grátis, desde que o produto esteja em condições originais de uso. Entre em contato pelo WhatsApp ou e-mail de suporte para iniciar a troca. O atendimento combina a coleta ou devolução com você.",
  },
  {
    id: "sacola",
    question: "Como monto a sacola e finalizo o pedido?",
    answer:
      "Escolha os produtos nas páginas de categoria ou no Monte o seu kit, adicione à sacola com a quantidade desejada e revise o resumo. No carrinho, você vê o total, o frete calculado pelo CEP e as opções de pagamento. Para finalizar, toque em “Pedir pelo WhatsApp” ou “Pagar com Pix ou Cartão” — o pedido sai pronto com um código e a entrega é combinada com você.",
  },
];

function Faq() {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggle = useCallback((id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  }, []);

  useEffect(() => {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });
    document.head.appendChild(script);
    return () => {
      document.head.removeChild(script);
    };
  }, []);

  return (
    <ScrollReveal delay={800} className="reveal-delay-3">
      {/* O id="perguntas-frequentes" fica só na <section> de app/page.tsx */}
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-5 sm:px-6 sm:py-8">
        <div className="mb-8">
          <SectionTitle
            kicker="Tira-dúvidas"
            title="Perguntas frequentes"
            subtitle="Tudo o que você precisa saber antes de pedir."
            align="center"
          />
        </div>
        <ul className="flex-1 space-y-2">
          {FAQS.map((item, index) => {
            const isOpen = openId === item.id;
            const controlsId = `faq-panel-${item.id}`;
            return (
              <li key={item.id} className="card overflow-hidden">
                <button
                  id={`faq-${item.id}`}
                  type="button"
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left bg-bg-soft/50 hover:bg-sun/50 transition-colors"
                  aria-expanded={isOpen}
                  aria-controls={controlsId}
                  onClick={() => toggle(item.id)}
                >
                  <span className="flex items-center gap-3 text-xl font-bold text-ink">
                    <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full border-[3px] border-ink bg-sun font-display text-base">
                      {index + 1}
                    </span>
                    {item.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`shrink-0 text-ink transition-transform duration-200 ease-in-out ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  >
                    ▾
                  </span>
                </button>
                <div
                  id={controlsId}
                  role="region"
                  aria-labelledby={`faq-${item.id}`}
                  hidden={!isOpen}
                  className="border-t-[3px] border-dashed border-ink bg-bg-soft/30 px-5 pb-4 pt-3"
                >
                  <p className="text-muted leading-relaxed">{item.answer}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </ScrollReveal>
  );
}

export { Faq };
export default Faq;
