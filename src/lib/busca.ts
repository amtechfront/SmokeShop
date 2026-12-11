import type { Product } from "@/types";

export interface FiltrosBusca {
  q?: string;
  categoria?: string;
  min?: string;
  max?: string;
  estoque?: string;
  ordem?: "preco" | "preco-desc" | "destaque";
}

/** Remove acentos e deixa em minúsculo para busca comparável. */
function semAcentos(texto: string): string {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/** Converte string da URL em número finito, senão retorna undefined (ignorado). */
function precoValido(valor: string | undefined): number | undefined {
  if (!valor) return undefined;
  const n = Number(valor);
  return Number.isFinite(n) ? n : undefined;
}

/**
 * Filtra e ordena uma lista de produtos já carregada.
 * Valores inválidos (ex.: min="abc") são ignorados sem quebrar.
 * O preço do produto já está em reais (não centavos).
 */
export function filtrarProdutos(lista: Product[], filtros: FiltrosBusca): Product[] {
  let resultado = lista;

  // Busca textual no nome e descrição, sem acento, case-insensitive
  if (filtros.q) {
    const termo = semAcentos(filtros.q.trim());
    if (termo) {
      resultado = resultado.filter(
        (p) =>
          semAcentos(p.name).includes(termo) ||
          semAcentos(p.description).includes(termo)
      );
    }
  }

  // Categoria exata
  if (filtros.categoria) {
    resultado = resultado.filter((p) => p.category === filtros.categoria);
  }

  // Faixa de preço (em reais)
  const min = precoValido(filtros.min);
  const max = precoValido(filtros.max);
  if (min !== undefined) {
    resultado = resultado.filter((p) => p.price >= min);
  }
  if (max !== undefined) {
    resultado = resultado.filter((p) => p.price <= max);
  }

  // Só com estoque maior que zero
  if (filtros.estoque === "1") {
    resultado = resultado.filter((p) => p.stock > 0);
  }

  // Ordenação (cópia para não mutar a lista original)
  if (filtros.ordem === "preco") {
    resultado = [...resultado].sort((a, b) => a.price - b.price);
  } else if (filtros.ordem === "preco-desc") {
    resultado = [...resultado].sort((a, b) => b.price - a.price);
  } else if (filtros.ordem === "destaque") {
    resultado = [...resultado].sort((a, b) => Number(b.featured) - Number(a.featured));
  }

  return resultado;
}
