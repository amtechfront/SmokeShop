import Link from "next/link";
import { Hero } from "@/components/Hero";
import { ProductGrid } from "@/components/ProductGrid";
import { Perks } from "@/components/Perks";

export default function Home() {
  return (
    <>
      <Hero />
      <ProductGrid />
      <Perks />
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-6 text-center wrap">
        <h2 className="text-3xl font-extrabold sm:text-4xl mb-6">Pronto para fazer contato?</h2>
        <p className="mx-auto mt-3 max-w-md text-xl text-ink-muted">Escolha um produto e adicione ao carrinho em poucos cliques.</p>
        <Link href="/#disponiveis" className="neon-btn mt-8">
          Ver os produtos
        </Link>
      </section>
    </>
  );
}
