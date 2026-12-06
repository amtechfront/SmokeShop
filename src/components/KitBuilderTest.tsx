"use client";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import type { Product } from "@/types";

type Step = "base" | "resumo";

export default function KitBuilder({ products }: { products: Product[] }) {
  const { addItem } = useCart();
  const [step, setStep] = useState<Step>("base");

  return (
    <section id="monte-seu-kit" className="mx-auto max-w-6xl px-5 py-14">
      <div className="card mb-8 p-6">
        <h1 className="text-3xl sm:text-4xl">Monte o seu kit</h1>
      </div>
      {step === "base" && (
        <div className="card p-6">
          <h2 className="text-2xl">Base</h2>
          <article className="card p-4">Teste</article>
        </div>
      )}
    </section>
  );
}
