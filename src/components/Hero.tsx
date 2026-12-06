import Link from "next/link";
import { ProductArt } from "@/components/ProductArt";
import { ConfiancaBar } from "@/components/ConfiancaBar";

const TRUST = ["Pedido pelo WhatsApp", "Entrega combinada com você", "Só para maiores de 18 anos"];

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b-[3px] border-ink">
      <div className="sunburst absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-5 py-12 sm:px-6 md:grid-cols-[1.1fr_0.9fr] md:py-16">
        <div>
          <p className="mb-4 inline-block rounded-full border-2 border-ink bg-sun px-4 py-1 text-base font-bold">
            Sedas, filtros e artigos de tabacaria
          </p>
          <h1 className="text-balance text-4xl sm:text-5xl lg:text-6xl">
            Tudo para a sua sessão em um só lugar.
            <br />
            <span className="accent-text">Confira nosso catálogo!</span>
          </h1>
          <div className="mt-8">
            <Link href="/produtos" className="btn-primary">
              Ver catálogo e comprar
            </Link>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-3 text-center">
            {TRUST.map((t, i) => {
              const bg = i === 0 ? "bg-leaf/10" : i === 1 ? "bg-sun/10" : "bg-fire/10";
              return (
                <div key={t} className={`card p-3 ${bg} border-ink/30`}>
                  <span aria-hidden="true" className="text-2xl mb-2 block">
                    {i === 0 ? "💬" : i === 1 ? "🚚" : "🔞"}
                  </span>
                  <p className="text-sm font-bold text-ink uppercase tracking-wide leading-tight">
                    {t}
                  </p>
                </div>
              );
            })}
          </div>
          <ConfiancaBar className="mt-8 pt-0 border-t border-ink/20" />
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

export default Hero;
