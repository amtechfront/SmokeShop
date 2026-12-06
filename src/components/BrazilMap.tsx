export function BrazilMap() {
  return (
    <section id="entregas" className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20 bg-ink/5 rounded-xl border border-terra/30">
      <div className="flex flex-col sm:flex-row gap-8 items-center">
        <div className="relative sm:w-1/2 w-full">
          <svg
            viewBox="0 0 200 200"
            className="w-full h-auto sm:h-64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Contorno do Brasil (estilizado old school) */}
            <path
              d="M40,160 Q50,140 70,130 Q90,120 100,110 Q120,100 140,90 Q160,80 170,70 Q175,60 165,50 Q155,40 140,35 Q130,30 120,30 Q100,25 80,30 Q60,35 50,45 Q40,55 35,70 Q30,85 25,100 Q20,115 25,130 Q30,145 35,155 Q40,165 40,160 Z"
              fill="#d7352b"
              stroke="#17110b"
              strokeWidth="3"
            />
            {/* Detalhes internos old school */}
            <path d="M80,110 Q90,100 100,95 Q110,90 120,85" stroke="#2f9e4f" strokeWidth="2" fill="none" />
            <path d="M60,100 Q70,90 80,85 Q90,80 100,75" stroke="#f2b705" strokeWidth="2" fill="none" />
            {/* Pinos de entrega */}
            <circle cx="70" cy="105" r="4" fill="#fff8e6" stroke="#17110b" strokeWidth="2" />
            <circle cx="110" cy="85" r="4" fill="#fff8e6" stroke="#17110b" strokeWidth="2" />
            <circle cx="90" cy="120" r="4" fill="#fff8e6" stroke="#17110b" strokeWidth="2" />
          </svg>
          <p className="mt-4 text-sm text-ink-muted text-center">Mapa ilustrativo — entregas para todo o Brasil</p>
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
