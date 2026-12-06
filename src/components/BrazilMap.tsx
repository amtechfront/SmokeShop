"use client";

import { useState } from "react";

export function BrazilMap() {
  const [hovered, setHovered] = useState<string | null>(null);

  const regioes = [
    { id: "norte", nome: "Norte", fill: "#1f6b34", d: "M45,165 Q40,155 38,140 Q36,125 33,110 Q30,95 28,80 Q26,65 24,50 Q22,38 24,32 Q28,28 31,26 Q36,26 42,30 Q48,34 51,40 Q46,55 42,70 Q38,85 34,100 Q30,115 34,130 Q38,145 42,155 Q47,165 45,165 Z" },
    { id: "nordeste", nome: "Nordeste", fill: "#f2b705", d: "M51,165 Q47,155 43,145 Q40,135 40,125 Q40,115 44,105 Q53,90 68,80 Q83,72 98,75 Q113,78 128,85 Q143,92 158,100 Q173,108 183,115 Q193,122 198,130 Q195,140 188,150 Q178,160 168,170 Q158,175 148,175 Q138,175 128,170 Q118,165 108,160 Q98,155 93,160 Q83,165 73,170 Q63,175 53,165 Z" },
    { id: "centro-oeste", nome: "Centro-Oeste", fill: "#2f9e4f", d: "M108,160 Q118,165 128,170 Q138,175 148,175 Q158,175 168,170 Q178,160 188,150 Q193,140 193,130 Q190,120 185,110 Q180,100 170,90 Q160,85 150,85 Q140,90 130,95 Q122,105 116,120 Q110,135 110,150 Q110,160 108,160 Z" },
    { id: "sudeste", nome: "Sudeste", fill: "#fff8e6", d: "M168,170 Q178,175 188,172 Q195,175 200,170 Q198,160 192,150 Q185,140 178,130 Q170,120 162,115 Q155,110 150,105 Q145,100 142,95 Q140,100 138,108 Q138,120 140,135 Q145,150 150,160 Q155,165 160,170 Q165,170 168,170 Z" },
    { id: "sul", nome: "Sul", fill: "#d7352b", d: "M51,165 Q60,170 70,172 Q80,175 90,175 Q100,175 110,172 Q115,170 120,165 Q125,160 130,155 Q135,150 140,145 Q145,140 150,135 Q155,130 160,125 Q165,120 170,115 Q170,110 165,105 Q160,100 155,100 Q145,100 140,105 Q135,110 130,115 Q125,120 120,130 Q115,140 110,150 Q105,160 100,165 Q90,170 75,170 Q65,170 55,165 Z" },
  ];

  const regiãoAtiva = hovered ? regioes.find((r) => r.id === hovered) : null;

  return (
    <section id="entregas" className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20 bg-ink/5 rounded-xl border border-terra/30">
      <div className="flex flex-col sm:flex-row gap-8 items-center">
        <div className="relative sm:w-1/2 w-full">
          <svg
            viewBox="0 0 220 200"
            className="w-full h-auto sm:h-72 block filter-[drop-shadow(6px_6px_0_#17110b)]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect x="0" y="0" width="220" height="200" fill="#fff8e6" stroke="#17110b" strokeWidth="3" />

            {regioes.map((r) => (
              <path
                key={r.id}
                id={`regiao-${r.id}`}
                d={r.d}
                fill={hovered === r.id ? "#fff8e6" : r.fill}
                stroke="#17110b"
                strokeWidth={hovered === r.id ? 4 : 3}
                onMouseEnter={() => setHovered(r.id)}
                onMouseLeave={() => setHovered(null)}
                className="cursor-pointer transition-all duration-150"
              />
            ))}

            <path
              d="M24,50 Q22,38 24,32 Q28,28 31,26 Q36,26 42,30 Q48,34 51,40 Q53,90 68,80 Q83,72 98,75 Q113,78 128,85 Q143,92 158,100 Q173,108 183,115 Q193,122 198,130 Q195,140 188,150 Q178,160 168,170 Q158,175 148,175 Q138,175 128,170 Q118,165 108,160 Q98,155 93,160 Q83,165 73,170 Q63,175 53,165 Q51,165 Q47,155 43,145 Q40,135 40,125 Q40,115 44,105 Q53,90 Q68,80 Q98,75 Q158,100 Q198,130 Q193,140 Q188,150 Q168,170 Q148,175 Q128,170 Q108,160 Q93,160 Q73,170 Q53,165 Q45,165 Q42,155 Q38,145 Q34,130 Q30,100 Q34,85 Q38,70 Q42,55 Q47,40 Q51,40 Q48,34 Q42,30 Q36,26 Q31,26 Q28,28 Q24,32 Q22,38 Q24,50 Z"
              fill="none"
              stroke="#17110b"
              strokeWidth="3"
            />
          </svg>

          {regiãoAtiva && (
            <div className="mt-4 card p-4">
              <h3 className="font-extrabold text-ink">{regiãoAtiva.nome}</h3>
              <p className="text-sm text-muted">Envio rápido e rastreado para esta região.</p>
            </div>
          )}
        </div>

        <div className="sm:w-1/2 w-full">
          <h2 className="text-3xl font-extrabold mb-4">Entregamos em todo o Brasil</h2>
          <p className="text-xl text-ink mb-6">
            De norte a sul, sua compra chega onde você estiver. Frete calculado pelo CEP no checkout e rastreio disponível após o envio.
          </p>
          <ul className="space-y-3 text-ink-muted">
            <li className="flex items-start gap-3">
              <span className="text-leaf-700 font-bold">✓</span>
              <span>Frete por região, baseado no seu CEP</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-leaf-700 font-bold">✓</span>
              <span>Frete grátis acima de R$ 299,00</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-leaf-700 font-bold">✓</span>
              <span>Pagamento via Mercado Pago (Pix ou cartão)</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-leaf-700 font-bold">✓</span>
              <span>Ou finalize pelo WhatsApp, sem cartão</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
