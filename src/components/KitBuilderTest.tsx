"use client";
import type { Product } from "@/types";

export default function KitBuilder({}: { products: Product[] }) {
  return (
    <section id="monte-seu-kit" className="mx-auto max-w-6xl px-5 py-14">
      <div className="card mb-8 p-6">
        <h2 className="text-lg font-bold">Monte seu kit (em teste)</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[]}
      </div>
    </section>
  );
}
