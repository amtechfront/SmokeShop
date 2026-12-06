import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { ProductGrid } from "@/components/ProductGrid";
import { TopSellers } from "@/components/TopSellers";
import { BrazilMap } from "@/components/BrazilMap";
import { Faq } from "@/components/Faq";
import { SocialLinks } from "@/components/SocialLinks";
import CupomBanner from "@/components/CupomBanner";
import { ScrollReveal } from "@/components/ScrollReveal";

export default async function Home({ searchParams }: { searchParams: Promise<{ categoria?: string }> }) {
  const { categoria } = await searchParams;
  return (
    <>
      <ScrollReveal delay={50} className="reveal-delay-1">
        <Hero />
      </ScrollReveal>
      <ScrollReveal delay={150} className="reveal-delay-2">
        <CupomBanner />
      </ScrollReveal>
      <ScrollReveal delay={200} className="reveal-delay-2">
        <ProductGrid featured={true} />
      </ScrollReveal>
      <ScrollReveal delay={350} className="reveal-delay-3">
        <TopSellers />
      </ScrollReveal>
      <ScrollReveal delay={500} className="reveal-delay-3">
        <BrazilMap />
      </ScrollReveal>
      <ScrollReveal delay={650} className="reveal-delay-3">
        <Faq />
      </ScrollReveal>
      <ScrollReveal delay={800} className="reveal-delay-3">
        <SocialLinks />
      </ScrollReveal>
      <ScrollReveal delay={950} className="reveal-delay-3">
        <HowItWorks />
      </ScrollReveal>
    </>
  );
}
