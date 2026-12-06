import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { ProductGrid } from "@/components/ProductGrid";
import { BrazilMap } from "@/components/BrazilMap";
import CupomModal from "@/components/CupomModal";
import { ScrollReveal } from "@/components/ScrollReveal";

export default async function Home({ searchParams }: { searchParams: Promise<{ categoria?: string }> }) {
  const { categoria } = await searchParams;
  return (
    <>
      <ScrollReveal delay={50} className="reveal-delay-1">
        <Hero />
      </ScrollReveal>

      <ScrollReveal delay={200} className="reveal-delay-2">
        <ProductGrid categoria={categoria} featured={true} />
      </ScrollReveal>

      <ScrollReveal delay={350} className="reveal-delay-3">
        <HowItWorks />
      </ScrollReveal>

      <ScrollReveal delay={500} className="reveal-delay-3">
        <BrazilMap />
      </ScrollReveal>

      <CupomModal />
    </>
  );
}
