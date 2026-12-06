import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import BestSellers from "@/components/BestSellers";
import { BrazilMap } from "@/components/BrazilMap";
import PromocoesSemana from "@/components/PromocoesSemana";
import Faq from "@/components/Faq";
import { ConfiancaBar } from "@/components/ConfiancaBar";
import CupomModal from "@/components/CupomModal";
import { ScrollReveal } from "@/components/ScrollReveal";
import { getProducts } from "@/lib/catalog";

export default async function Home() {
  const allProducts = await getProducts();
  const promoProducts = allProducts
    .filter((p) => p.available && p.pricePromo && p.pricePromo < p.price)
    .slice(0, 4);

  return (
    <div
      className="h-screen overflow-y-auto scroll-snap-type-y-mandatory"
      style={{ scrollBehavior: "smooth" }}
    >
      {/* O Hero fica fora do ScrollReveal: é a primeira coisa que a pessoa vê e já tem a própria animação */}
      <section className="h-screen scroll-snap-align-start">
        <Hero />
      </section>

      <section className="h-screen scroll-snap-align-start">
        <ConfiancaBar />
      </section>

      <section className="h-screen scroll-snap-align-start">
        <ScrollReveal delay={350} className="reveal-delay-3 h-full">
          <BestSellers />
        </ScrollReveal>
      </section>

      <section className="h-screen scroll-snap-align-start">
        <ScrollReveal delay={500} className="reveal-delay-3 h-full">
          <HowItWorks />
        </ScrollReveal>
      </section>

      <section className="h-screen scroll-snap-align-start">
        <PromocoesSemana products={promoProducts} />
      </section>

      <section className="h-screen scroll-snap-align-start">
        <ScrollReveal delay={650} className="reveal-delay-3 h-full">
          <BrazilMap />
        </ScrollReveal>
      </section>

      <section className="h-screen scroll-snap-align-start">
        <Faq />
      </section>

      <section className="min-h-screen scroll-snap-align-start pb-24">
        <CupomModal />
      </section>
    </div>
  );
}
