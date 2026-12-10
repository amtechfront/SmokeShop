import Link from "next/link";
import { ProductArt } from "@/components/ProductArt";

const TRUST = ["Pedido pelo WhatsApp", "Entrega combinada com você", "Só para maiores de 18 anos"];

export function Hero() {
  return (
    <section className="relative flex flex-1 items-center overflow-hidden">
      <div className="sunburst absolute inset-0" aria-hidden="true" />
      {/* Faixa diagonal decorativa */}
      <div className="absolute inset-0 -z-10 bg-sun rotate-[-6deg] origin-top-left -translate-y-[80px] translate-x-[-15%] opacity-80" aria-hidden="true" />
      <div className="absolute inset-0 -z-10 bg-leaf/10 rotate-[-6deg] origin-top-left -translate-y-[100px] translate-x-[-20%] opacity-50" aria-hidden="true" />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-5 py-14 sm:px-6 md:grid-cols-[1.15fr_0.85fr] md:py-20">
        <div className="relative z-10 flex flex-col items-start gap-4 max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-sun px-4 py-2 text-base font-display leading-none shadow-[3px_3px_0_#2f9e4f]">
            Sedas, filtros e artigos de tabacaria
          </span>

          <h1 className="text-balance text-5xl sm:text-6xl lg:text-7xl font-display font-bold tracking-tight leading-tight">
            Tudo para a sua sessão
            <br />
            <span className="accent-text">em um só lugar.</span>
          </h1>

          <p className="mt-4 text-lg sm:text-xl text-ink/80 font-normal max-w-xl leading-relaxed">
            Monte seu kit de tabacaria com os melhores produtos e finalize o pedido pelo WhatsApp.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-start gap-4">
            <Link href="/produtos" className="btn-primary !min-h-[56px] !px-8 !py-3 text-xl font-bold shadow-[4px_4px_0_#2f9e4f] hover:shadow-[6px_6px_0_#2f9e4f] transition-all">
              Ver catálogo e comprar
            </Link>
            <Link href="/whatsapp" className="btn-outline !min-h-[56px] !px-8 !py-3 text-xl font-bold shadow-[4px_4px_0_#2f9e4f] hover:shadow-[6px_6px_0_#2f9e4f] transition-all">
              Pedido pelo WhatsApp
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-medium">
            {TRUST.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span aria-hidden="true" className="grid size-5 place-items-center rounded-full border-2 border-ink bg-[#2f9e4f] text-xs font-extrabold text-paper">✓</span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto grid aspect-square w-full max-w-md place-items-center" aria-hidden="true">
          <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full hero-svg" aria-hidden="true">
            <circle cx="200" cy="200" r="190" fill="#17110b" />
            <circle cx="200" cy="200" r="176" fill="#d7352b" />
            <circle cx="200" cy="200" r="146" fill="#f2b705" />
            <circle cx="200" cy="200" r="116" fill="#2f9e4f" />
            <circle className="spin" cx="200" cy="200" r="161" fill="none" stroke="#17110b" strokeWidth="4" strokeDasharray="2 14" strokeLinecap="round" />
            <circle className="spin" cx="200" cy="200" r="131" fill="none" stroke="#17110b" strokeWidth="4" strokeDasharray="2 14" strokeLinecap="round" style={{ animationDirection: "reverse" }} />
            <circle cx="200" cy="200" r="88" fill="#fff8e6" stroke="#17110b" strokeWidth="4" />
          </svg>
          <ProductArt art="seda" ink="#f2b705" className="relative w-[38%]" />
        </div>
      </div>
    </section>
  );
}

export default Hero;
