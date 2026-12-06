import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { ProductGrid } from "@/components/ProductGrid";

export default async function Home({ searchParams }: { searchParams: Promise<{ categoria?: string }> }) {
  const { categoria } = await searchParams;
  return (
    <>
      <Hero />
      <ProductGrid categoria={categoria} />
      <HowItWorks />
    </>
  );
}
