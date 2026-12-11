import Link from "next/link";
import type { Metadata } from "next";
import { ProductGrid } from "@/components/ProductGrid";
import { SectionTitle } from "@/components/SectionTitle";
import { CATEGORIES } from "@/data/categories";
import { getProducts } from "@/lib/catalog";
import { filtrarProdutos, type FiltrosBusca } from "@/lib/busca";
import CupomModal from "@/components/CupomModal";
import { getStoreConfig } from "@/lib/store-config";

type ProdutosSearchParams = FiltrosBusca & {
  categoria?: string;
};

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<ProdutosSearchParams>;
}): Promise<Metadata> {
  const config = await getStoreConfig();
  const { q, categoria } = await searchParams;
  const cat = categoria ? CATEGORIES.find((c) => c.id === categoria) : undefined;
  const titulo = cat
    ? `${cat.label} | ${config.siteTitle}`
    : q
      ? `Busca: "${q}" | ${config.siteTitle}`
      : `Todos os produtos | ${config.siteTitle}`;
  return {
    title: titulo,
    description: cat
      ? `Conheça nossa linha de ${cat.label.toLowerCase()} e artigos de tabacaria com estilo roots.`
      : q
        ? `Resultados para "${q}" na ${config.siteTitle}.`
        : `Todos os produtos da loja ${config.siteTitle.toLowerCase()}.`,
    ...(q ? {} : { keywords: config.siteKeywords.split(",").map((k: string) => k.trim()) }),
  };
}

export default async function ProdutosPage({
  searchParams,
}: {
  searchParams: Promise<ProdutosSearchParams>;
}) {
  const filtros = await searchParams;
  const { q, categoria, min, max, estoque, ordem } = filtros;
  const atual = CATEGORIES.find((c) => c.id === categoria);

  const todos = (await getProducts()).filter((p) => p.available);
  const produtos = filtrarProdutos(todos, {
    q,
    categoria,
    min,
    max,
    estoque,
    ordem,
  });

  const vazio = produtos.length === 0;

  return (
    <section className="mx-auto max-w-6xl px-5 py-14 sm:px-6 md:py-20">
      <SectionTitle
        as="h1"
        kicker="Catálogo"
        title={atual ? atual.label : "Todos os produtos"}
        subtitle="Escolha uma categoria ou veja tudo de uma vez."
      />

      <form
        method="GET"
        action="/produtos"
        className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-gray-200/60 pb-6"
      >
        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold block">Buscar</label>
          <input
            name="q"
            type="text"
            defaultValue={q ?? ""}
            placeholder="ex.: seda"
            className="block w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold block">Categoria</label>
          <select
            name="categoria"
            className="block w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50"
          >
            <option value="">Todas</option>
            {CATEGORIES.map((c) => (
              <option
                key={c.id}
                value={c.id}
                selected={categoria === c.id}
              >
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold block">Preço mínimo (R$)</label>
          <input
            name="min"
            type="number"
            step="0.01"
            min="0"
            defaultValue={min ?? ""}
            className="block w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold block">Preço máximo (R$)</label>
          <input
            name="max"
            type="number"
            step="0.01"
            min="0"
            defaultValue={max ?? ""}
            className="block w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              name="estoque"
              type="checkbox"
              defaultChecked={estoque === "1"}
              className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
            />
            Só com estoque
          </label>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold block">Ordenar por</label>
          <select
            name="ordem"
            className="block w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50"
          >
            <option value="" selected={!ordem}>
              Padrão
            </option>
            <option value="preco" selected={ordem === "preco"}>
              Preço: menor primeiro
            </option>
            <option value="preco-desc" selected={ordem === "preco-desc"}>
              Preço: maior primeiro
            </option>
            <option value="destaque" selected={ordem === "destaque"}>
              Destaques primeiro
            </option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded border border-gray-300 bg-white px-5 py-2 text-sm font-semibold hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-amber-500/50 disabled:opacity-50 disabled:pointer-events-none"
          >
            Filtrar
          </button>
        </div>
      </form>

      <nav aria-label="Filtrar por categoria" className="mt-8 flex flex-wrap gap-2">
        <Link
          href="/produtos"
          scroll={false}
          className="size-btn inline-flex items-center"
          aria-current={!atual && !q ? "page" : undefined}
        >
          Todos
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c.id}
            href={`/produtos?categoria=${c.id}${q ? `&q=${q}` : ""}`}
            scroll={false}
            className="size-btn inline-flex items-center"
            aria-current={atual?.id === c.id ? "page" : undefined}
          >
            {c.label}
          </Link>
        ))}
      </nav>

      {vazio ? (
        <p className="mt-8 text-xl text-muted">
          Nenhum produto encontrado.{" "}
          <Link
            href="/produtos"
            className="underline underline-offset-4 hover:no-underline"
          >
            Limpar filtros
          </Link>
        </p>
      ) : (
        <ProductGrid products={produtos} />
      )}

      <CupomModal />
    </section>
  );
}
