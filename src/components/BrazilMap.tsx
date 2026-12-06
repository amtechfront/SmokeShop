"use client";

export function BrazilMap() {
  return (
    <section id="entregas" className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20 bg-ink/5 rounded-xl border border-terra/30">
      <div className="flex flex-col sm:flex-row gap-8 items-center">
        <div className="relative sm:w-1/2 w-full">
          <div
            className="inline-block duration-150 ease-in-out"
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.transform = "translate(-2px, -2px)";
              (e.currentTarget as HTMLElement).style.boxShadow = "6px 6px 0 var(--ink)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.transform = "";
              (e.currentTarget as HTMLElement).style.boxShadow = "";
            }}
          >
            <svg
              viewBox="0 0 200 200"
              className="w-full h-auto sm:h-64 block"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Região Norte - verde folha */}
              <path
                d="M55,165 Q45,155 40,140 Q38,125 35,110 Q32,95 30,80 Q28,65 25,50 Q22,38 25,32 Q28,28 32,26 Q38,26 45,30 Q52,34 55,40 Q50,55 45,70 Q40,85 35,100 Q30,115 35,130 Q40,145 45,155 Q50,165 55,165 Z"
                fill="#2f9e4f"
                stroke="#17110b"
                strokeWidth="2"
              />
              {/* Região Nordeste - amarelo sun */}
              <path
                d="M55,165 Q50,155 45,145 Q40,135 40,125 Q40,115 45,105 Q55,90 70,80 Q85,72 100,75 Q115,78 130,85 Q145,92 160,100 Q175,108 185,115 Q195,122 200,130 Q195,140 190,150 Q180,160 170,170 Q160,175 150,175 Q140,175 130,170 Q120,165 110,160 Q100,155 95,160 Q85,165 75,170 Q65,175 55,165 Z"
                fill="#f2b705"
                stroke="#17110b"
                strokeWidth="2"
              />
              {/* Região Sudeste/Centro - fundo escuro */}
              <path
                d="M110,160 Q120,165 130,170 Q140,175 150,175 Q160,175 170,170 Q180,160 190,150 Q195,140 200,130 Q200,120 195,110 Q190,100 180,90 Q170,85 160,85 Q150,85 140,90 Q130,95 125,105 Q120,115 115,130 Q110,145 110,160 Z"
                fill="#17110b"
                stroke="#17110b"
                strokeWidth="2"
              />
              {/* Região Sul - vermelho terra */}
              <path
                d="M55,165 Q65,170 75,172 Q85,175 95,175 Q105,175 115,172 Q120,170 125,165 Q130,160 135,155 Q140,150 145,145 Q150,140 155,135 Q160,130 165,125 Q170,120 175,115 Q175,110 170,105 Q165,100 160,100 Q150,100 145,105 Q140,110 135,115 Q130,120 125,130 Q120,140 115,150 Q110,160 100,165 Q90,170 75,170 Q65,170 55,165 Z"
                fill="#d7352b"
                stroke="#17110b"
                strokeWidth="2"
              />
              {/* Linhas internas old school */}
              <path d="M90,110 Q100,100 110,95 Q120,90 130,85" stroke="#2f9e4f" strokeWidth="2" fill="none" opacity="0.5" />
              <path d="M70,100 Q80,90 90,85 Q100,80 110,75" stroke="#f2b705" strokeWidth="2" fill="none" opacity="0.5" />
              {/* Pinos de entrega */}
              <circle cx="70" cy="105" r="4.5" fill="#fff8e6" stroke="#17110b" strokeWidth="2.5" />
              <circle cx="115" cy="85" r="4.5" fill="#fff8e6" stroke="#17110b" strokeWidth="2.5" />
              <circle cx="95" cy="120" r="4.5" fill="#fff8e6" stroke="#17110b" strokeWidth="2.5" />
            </svg>
            <p className="mt-4 text-sm text-ink-muted text-center">Mapa ilustrativo — entregas para todo o Brasil</p>
          </div>
        </div>
        <div className="sm:w-1/2 w-full">
          <h2 className="text-3xl font-extrabold mb-4">Enviamos para todo o Brasil</h2>
          <p className="text-xl text-ink mb-6">
            De norte a sul, sua compra chega onde você estiver. Frete calculado pelo CEP no checkout.
          </p>
          <ul className="space-y-3 text-ink-muted">
            <li className="flex items-start gap-3">
              <span className="text-terra-800 font-bold">✓</span>
              <span>Frete por região, baseado no seu CEP</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-terra-800 font-bold">✓</span>
              <span>Frete grátis acima de R$ 299,00</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-terra-800 font-bold">✓</span>
              <span>Pagamento via Mercado Pago (Pix ou cartão)</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-terra-800 font-bold">✓</span>
              <span>Ou finalize pelo WhatsApp, sem cartão</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
