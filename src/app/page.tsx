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
      className="scroll-snap-type-y-mandatory overflow-y-auto"
      style={{ scrollBehavior: "smooth" }}
    >
      {/* O Hero fica fora do ScrollReveal: é a primeira coisa que a pessoa vê e já tem a própria animação */}
      <section className="scroll-snap-align-start py-14 sm:py-20">
        <Hero />
      </section>

      <section className="scroll-snap-align-start py-10 sm:py-14">
        <ConfiancaBar />
      </section>

      <section className="scroll-snap-align-start py-14 sm:py-20">
        <ScrollReveal delay={350} className="reveal-delay-3">
          <BestSellers />
        </ScrollReveal>
      </section>

      <section className="scroll-snap-align-start py-14 sm:py-20">
        <ScrollReveal delay={500} className="reveal-delay-3">
          <HowItWorks />
        </ScrollReveal>
      </section>

      <section className="scroll-snap-align-start py-14 sm:py-20">
        <PromocoesSemana products={promoProducts} />
      </section>

      <section className="scroll-snap-align-start py-14 sm:py-20">
        <ScrollReveal delay={650} className="reveal-delay-3">
          <BrazilMap />
        </ScrollReveal>
      </section>

      <section className="scroll-snap-align-start py-16 sm:py-24">
        <Faq />
      </section>

      <section className="scroll-snap-align-start py-12 sm:py-16">
        <CupomModal />
      </section>
    </div>
  );
}
