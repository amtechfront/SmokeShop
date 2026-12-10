import Link from "next/link";
import { ProductArt } from "@/components/ProductArt";

const TRUST = ["Pedido pelo WhatsApp", "Entrega combinada com você"];

// Defina NEXT_PUBLIC_WHATSAPP no .env.local, só com números (ex.: 5549999999999)
const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP ?? "";

export function Hero() {
  return (
    <section className="relative flex flex-1 items-center overflow-hidden">
      <div className="sunburst absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-5 py-10 sm:px-8 md:grid-cols-[1.25fr_0.75fr] md:py-16">
        <div>
          <p className="mb-5 inline-block rounded-full border-2 border-ink bg-sun px-4 py-1 text-base font-display">
            Sedas, filtros e artigos de tabacaria
          </p>
          <h1 className="max-w-3xl text-balance text-4xl font-display sm:text-5xl lg:text-7xl">
            Tudo para a sua sessão em um só lugar.
            <br />
            <span className="accent-text font-display">Sedas, filtros e muito mais.</span>
          </h1>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
            <Link href="/produtos" className="btn-primary w-full text-center sm:w-auto">
              Ver catálogo e comprar
            </Link>
            {WHATSAPP && (
              <a
                href={`https://wa.me/${WHATSAPP}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary w-full sm:w-auto"
              >
                Chamar no WhatsApp
              </a>
            )}
          </div>

          <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-lg font-semibold">
            {TRUST.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span aria-hidden="true" className="grid size-6 place-items-center rounded-full border-2 border-ink bg-[#2f9e4f] text-xs font-extrabold text-paper">✓</span>
                {t}
              </li>
            ))}
            <li className="flex items-center gap-2 rounded-full border-2 border-ink bg-[#d7352b] px-3 py-0.5 font-display text-paper">
              +18
              <span className="font-sans text-base font-semibold">Só para maiores de 18 anos</span>
            </li>
          </ul>
        </div>

        <div className="hero-float relative mx-auto grid aspect-square w-full max-w-md place-items-center" aria-hidden="true">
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
