import Link from "next/link";
import { ProductArt } from "@/components/ProductArt";

const TRUST = ["Pedido pelo WhatsApp", "Entrega combinada com você", "Só para maiores de 18 anos"];

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b-[3px] border-ink">
      <div className="sunburst absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 sm:px-6 md:grid-cols-[1.1fr_0.9fr] md:py-20">
        <div>
          <p className="mb-4 inline-block rounded-full border-2 border-ink bg-sun px-4 py-1 text-base font-bold">Sedas, filtros e artigos de tabacaria</p>
          <h1 className="text-balance text-4xl sm:text-5xl lg:text-6xl">
            Tudo pro seu rolê,
            <br />
            <span className="accent-text">com alma roots.</span>
          </h1>
          <p className="mt-6 max-w-lg text-xl leading-snug text-muted">
            Escolha os produtos, monte a sacola e peça pelo WhatsApp. A gente confirma o pagamento e combina a entrega com você.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <Link href="#produtos" className="btn-primary">Ver os produtos</Link>
            <Link href="#como-funciona" className="btn-secondary">Como funciona</Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-medium">
            {TRUST.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span aria-hidden="true" className="grid h-5 w-5 place-items-center rounded-full border-2 border-ink bg-[#2f9e4f] text-xs font-extrabold text-paper">✓</span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto grid aspect-square w-full max-w-md place-items-center" aria-hidden="true">
          <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full">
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
