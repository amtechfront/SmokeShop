import Link from "next/link";
import { ProductArt } from "@/components/ProductArt";

export interface HeroProps {
  heroTitle?: string;
  heroSubtitle?: string;
  ageGateEnabled?: boolean;
  ageGateBadgeText?: string;
  whatsappNumber?: string;
}

export function Hero({
  heroTitle = "Tudo para a sua sessão em um só lugar.",
  heroSubtitle = "Sedas, filtros e artigos de tabacaria",
  ageGateEnabled = true,
  ageGateBadgeText = "Só para maiores de 18 anos",
  whatsappNumber = "",
}: HeroProps) {
  return (
    <section className="relative flex flex-1 items-center overflow-hidden">
      <div className="sunburst absolute inset-0 opacity-40 md:opacity-100" aria-hidden="true" />
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-6 px-4 py-6 sm:px-6 sm:py-8 md:gap-10 md:px-8 md:py-16">
        <div>
          <h1 className="hero-titulo max-w-3xl text-balance text-[1.75rem] font-display sm:text-5xl lg:text-7xl">
            {heroTitle}
            <br className="max-sm:hidden" />
            <span className="hero-sub accent-text mt-3 block font-display text-[0.52em] sm:mt-0 sm:inline sm:text-[1em]">{heroSubtitle}</span>
          </h1>

          <div className="mt-6 sm:mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
            <Link href="/produtos" className="btn-primary w-full text-center sm:w-auto min-h-[3.2rem]">
              Ver catálogo e comprar
            </Link>
            {whatsappNumber && (
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary w-full text-center sm:w-auto min-h-[3.2rem]"
              >
                Chamar no WhatsApp
              </a>
            )}
          </div>

          {ageGateEnabled && (
            <p className="hidden items-center gap-2 rounded-full border-2 border-ink bg-[#d7352b] px-3 py-0.5 font-display text-paper text-sm sm:flex sm:text-base">
              +18
              <span className="font-sans font-semibold">{ageGateBadgeText}</span>
            </p>
          )}
        </div>

        <div className="hero-float relative mx-auto hidden aspect-square w-full max-w-xs place-items-center sm:max-w-md md:grid" aria-hidden="true">
          <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full hero-svg" aria-hidden="true">
            <circle cx="200" cy="200" r="190" fill="#17110b" />
            <circle cx="200" cy="200" r="176" fill="#d7352b" />
            <circle cx="200" cy="200" r="146" fill="#f2b705" />
            <circle cx="200" cy="200" r="116" fill="#2f9e4f" />
            <circle className="spin" cx="200" cy="200" r="161" fill="none" stroke="#17110b" strokeWidth="4" strokeDasharray="2 14" strokeLinecap="round" />
            <circle className="spin" cx="200" cy="200" r="131" fill="none" stroke="#17110b" strokeWidth="4" strokeDasharray="2 14" strokeLinecap="round" style={{ animationDirection: "reverse" }} />
            <circle cx="200" cy="200" r="88" fill="#fff8e6" stroke="#17110b" strokeWidth="4" />
          </svg>
          <ProductArt art="seda" ink="#f2b705" className="relative w-[42%]" />
        </div>
      </div>
    </section>
  );
}

export default Hero;
