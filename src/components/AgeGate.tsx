"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** Pergunta se a pessoa tem 18 anos ou mais antes de mostrar a loja. */
export function AgeGate({
  confirmed,
  ageGateTitle = "Você tem 18 anos ou mais?",
  ageGateText = "Este site vende artigos de tabacaria e é só para maiores de 18 anos.",
  ageGateDeniedTitle = "Entrada só para maiores de 18 anos",
  ageGateDeniedText = "Sentimos muito, mas este site é só para quem tem 18 anos ou mais.",
}: {
  confirmed: boolean;
  ageGateTitle?: string;
  ageGateText?: string;
  ageGateDeniedTitle?: string;
  ageGateDeniedText?: string;
  ageGateBadgeText?: string;
}) {
  const pathname = usePathname();
  const [ok, setOk] = useState(confirmed);
  const [denied, setDenied] = useState(false);
  const yesRef = useRef<HTMLButtonElement>(null);
  const hidden = ok || pathname.startsWith("/admin");

  useEffect(() => {
    // Enquanto o aviso está aberto, o resto da página fica inacessível (teclado e leitor de tela).
    const root = document.getElementById("app-root");
    if (root) root.inert = !hidden;
    if (!hidden) yesRef.current?.focus();
  }, [hidden]);

  if (hidden) return null;

  const confirm = () => {
    document.cookie = "maior18=1; path=/; max-age=31536000; samesite=lax";
    setOk(true);
  };

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-ink/90 p-6">
      <div role="dialog" aria-modal="true" aria-labelledby="idade-titulo" className="card w-full max-w-md overflow-hidden text-center">
        <div className="hazard h-3 border-b-[3px] border-ink" aria-hidden="true" />
        <div className="p-8">
          <span aria-hidden="true" className="sticker mb-5 size-16 text-2xl">+18</span>
          {denied ? (
            <>
              <h2 id="idade-titulo" className="mt-6 text-2xl">{ageGateDeniedTitle}</h2>
              <p className="mt-3 text-lg text-muted">{ageGateDeniedText}</p>
              <button type="button" className="btn-secondary mt-6" onClick={() => setDenied(false)}>Voltar</button>
            </>
          ) : (
            <>
              <h2 id="idade-titulo" className="mt-6 text-2xl font-display font-extrabold">
                {ageGateTitle}
              </h2>
              <p className="mt-3 text-lg text-muted">{ageGateText}</p>
              <div className="mt-6 flex flex-col gap-4">
                <button ref={yesRef} type="button" className="btn-primary" onClick={confirm}>
                  Sim, tenho 18 anos ou mais
                </button>
                <button type="button" className="btn-secondary" onClick={() => setDenied(true)}>
                  Não
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
