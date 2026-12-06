import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import BestSellers from "@/components/BestSellers";
import { BrazilMap } from "@/components/BrazilMap";
import PromocoesSemana from "@/components/PromocoesSemana";
import { ConfiancaBar } from "@/components/ConfiancaBar";
import CupomModal from "@/components/CupomModal";
import { ScrollReveal } from "@/components/ScrollReveal";

export default async function Home() {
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

      <PromocoesSemana />

      <ScrollReveal delay={650} className="reveal-delay-3">
        <BrazilMap />
      </ScrollReveal>

      <CupomModal />
    </>
  );
}
