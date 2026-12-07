"use client";

import { useCallback, useEffect, useState } from "react";

const SECTION_ORDER = ["hero", "mais-vendidos", "como-funciona", "promocoes", "mapa-brasil", "perguntas-frequentes"];

/** Seções que existem na página agora (a de promoções, por exemplo, some quando não há oferta). */
function secoesPresentes(): string[] {
  return SECTION_ORDER.filter((id) => document.getElementById(id));
}

export function ScrollArrow() {
  const [atualId, setAtualId] = useState("hero");
  const [temProxima, setTemProxima] = useState(true);

  const irParaProxima = useCallback(() => {
    const ids = secoesPresentes();
    const proximo = ids[ids.indexOf(atualId) + 1];
    document.getElementById(proximo)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [atualId]);

  useEffect(() => {
    const ids = secoesPresentes();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setAtualId(entry.target.id);
        });
      },
      { root: null, rootMargin: "-40% 0% -50% 0%", threshold: 0 }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const ids = secoesPresentes();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTemProxima(ids.indexOf(atualId) < ids.length - 1);
  }, [atualId]);

  if (!temProxima) return null;

  return (
    <button
      type="button"
      onClick={irParaProxima}
      className="fixed bottom-8 right-8 z-50 flex size-14 items-center justify-center rounded-full border-[3px] border-ink bg-sun shadow-[3px_3px_0_#17110b] transition-all duration-100 hover:bg-[#ffd23f] hover:shadow-[4px_4px_0_#17110b] active:translate-x-px active:translate-y-px active:shadow-[1px_1px_0_#17110b] motion-safe:animate-bounce"
      aria-label="Ir para a próxima seção"
      title="Ir para a próxima seção"
    >
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
        <path d="M11 6L11 16M7 12L11 16L15 12" stroke="#17110b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

export default ScrollArrow;
