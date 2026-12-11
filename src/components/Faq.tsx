"use client";

import { useState, useCallback, useEffect } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SectionTitle } from "@/components/SectionTitle";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FaqProps {
  faqs?: FaqItem[];
}

function Faq({ faqs = [] as FaqItem[] }: FaqProps) {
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
      mainEntity: faqs.map((item) => ({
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
  }, [faqs]);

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
          {faqs.map((item, index) => {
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
