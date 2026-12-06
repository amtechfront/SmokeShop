import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { ProductGrid } from "@/components/ProductGrid";
import { TopSellers } from "@/components/TopSellers";
import { BrazilMap } from "@/components/BrazilMap";
import { Faq } from "@/components/Faq";
import { SocialLinks } from "@/components/SocialLinks";

export default async function Home({ searchParams }: { searchParams: Promise<{ categoria?: string }> }) {
  const { categoria } = await searchParams;
  return (
    <>
      <Hero />
      <ProductGrid featured={true} />
      <TopSellers />
      <BrazilMap />
      <Faq />
      <SocialLinks />
      <HowItWorks />
    </>
  );
}
