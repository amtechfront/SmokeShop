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
    <>
      {/* O Hero fica fora do ScrollReveal: é a primeira coisa que a pessoa vê e já tem a própria animação */}
      <Hero />

      <ConfiancaBar />

      <ScrollReveal delay={350} className="reveal-delay-3">
        <BestSellers />
      </ScrollReveal>

      <ScrollReveal delay={500} className="reveal-delay-3">
        <HowItWorks />
      </ScrollReveal>

      <PromocoesSemana products={promoProducts} />

      <ScrollReveal delay={650} className="reveal-delay-3">
        <BrazilMap />
      </ScrollReveal>

      <Faq />

      <CupomModal />
    </>
  );
}
