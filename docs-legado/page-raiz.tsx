import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import BestSellers from "@/components/BestSellers";
import { BrazilMap } from "@/components/BrazilMap";
import PromocoesSemana from "@/components/PromocoesSemana";
import Faq from "@/components/Faq";
import { Marquee } from "@/components/Marquee";
import CupomModal from "@/components/CupomModal";
import { ScrollArrow } from "@/components/ScrollArrow";
import { ScrollReveal } from "@/components/ScrollReveal";
import { getProducts } from "@/lib/catalog";

// Cada seção ocupa uma tela e o conteúdo fica centralizado, sem sobrar vazio embaixo.
// Os ids ficam SÓ nestas <section>; os componentes de dentro não repetem o id.
const TELA = "flex min-h-[calc(100svh-5rem)] scroll-mt-20 flex-col justify-center overflow-hidden py-6 sm:py-10";

export default async function Home() {
  const allProducts = await getProducts();
  const promoProducts = allProducts
    .filter((p) => p.available && p.pricePromo && p.pricePromo < p.price)
    .slice(0, 3);

  return (
    <div className="min-h-screen">
      {/* Hero + letreiro de confiança cabem juntos na primeira tela */}
      <section id="hero" className="flex min-h-[calc(100svh-7.5rem)] scroll-mt-20 flex-col overflow-hidden">
        <Hero />
      </section>
      <Marquee />

      <section id="mais-vendidos" className={TELA}>
        <ScrollReveal delay={350} className="reveal-delay-3 flex flex-1 flex-col">
          <BestSellers />
        </ScrollReveal>
      </section>

      <section id="como-funciona" className={TELA}>
        <ScrollReveal delay={500} className="reveal-delay-3 flex flex-1 flex-col">
          <HowItWorks />
        </ScrollReveal>
      </section>

      {/* Sem promoção ativa, a seção inteira some (antes sobrava uma tela em branco) */}
      {promoProducts.length > 0 && (
        <section id="promocoes" className={`${TELA} border-y-[3px] border-ink bg-sun/25`}>
          <PromocoesSemana products={promoProducts} />
        </section>
      )}

      <section id="mapa-brasil" className="flex min-h-[calc(100svh-7.5rem)] scroll-mt-20 flex-col overflow-hidden md:h-[calc(100svh-7.5rem)]">
        <ScrollReveal delay={650} className="reveal-delay-3 flex min-h-0 flex-1 flex-col">
          <BrazilMap />
        </ScrollReveal>
      </section>

      <section id="perguntas-frequentes" className={TELA}>
        <Faq />
      </section>

      {/* O cupom é um modal: não precisa de uma tela só para ele */}
      <CupomModal />

      <ScrollArrow />
    </div>
  );
}
