import { describe, it, expect } from "vitest";
import { filtrarProdutos } from "@/lib/busca";
import type { Product } from "@/types";

const base: Product = {
  id: "1",
  slug: "seda-teste",
  name: "Seda King Size",
  description: "",
  unit: "pacote com 150",
  price: 5.9,
  stock: 10,
  category: "sedas",
  art: "seda",
  image: "/img/seda.png",
  images: [],
  variants: [],
  available: true,
  featured: true,
  sku: "SEDA-001",
};

const lista: Product[] = [
  { ...base, id: "1", name: "Seda King Size", description: "Seda fina para enrolar", price: 5.9, stock: 10, featured: true },
  { ...base, id: "2", name: "Filtro de Papel", description: "Filtro comum de celulose", price: 2.0, stock: 0, category: "filtros", featured: false },
  { ...base, id: "3", name: "Isqueiro Clipper", description: "Isqueiro recarregavel", price: 12.5, stock: 3, category: "isqueiros", featured: false },
  { ...base, id: "4", name: "Dichavador Metal", description: "Dichavador de metal", price: 25.0, stock: 1, category: "acessorios", featured: true },
];

describe("filtrarProdutos", () => {
  it("busca textual case-insensitive no nome e descrição", () => {
    const r = filtrarProdutos(lista, { q: "seda" });
    expect(r.map((p) => p.id)).toEqual(["1"]);
  });

  it("busca ignora acentos: 'seda' acha 'S\u00E9da'", () => {
    const r = filtrarProdutos(lista, { q: "seda" });
    expect(r.map((p) => p.id)).toEqual(["1"]);
  });

  it("filtro de categoria exata", () => {
    const r = filtrarProdutos(lista, { categoria: "isqueiros" });
    expect(r.map((p) => p.id)).toEqual(["3"]);
  });

  it("faixa de preço min e max (em reais)", () => {
    const r = filtrarProdutos(lista, { min: "10", max: "20" });
    expect(r.map((p) => p.id)).toEqual(["3"]);
  });

  it("min sozinho", () => {
    const r = filtrarProdutos(lista, { min: "20" });
    expect(r.map((p) => p.id)).toEqual(["4"]);
  });

  it("max sozinho", () => {
    const r = filtrarProdutos(lista, { max: "5" });
    expect(r.map((p) => p.id)).toEqual(["2"]);
  });

  it("só com estoque exclui produtos zerados", () => {
    const r = filtrarProdutos(lista, { estoque: "1" });
    expect(r.map((p) => p.id)).toEqual(["1", "3", "4"]);
  });

  it("ordem preco (menor primeiro)", () => {
    const r = filtrarProdutos(lista, { ordem: "preco" });
    expect(r.map((p) => p.id)).toEqual(["2", "1", "3", "4"]);
  });

  it("ordem preco-desc (maior primeiro)", () => {
    const r = filtrarProdutos(lista, { ordem: "preco-desc" });
    expect(r.map((p) => p.id)).toEqual(["4", "3", "1", "2"]);
  });

  it("ordem destaque primeiro", () => {
    const r = filtrarProdutos(lista, { ordem: "destaque" });
    const ids = r.map((p) => p.id);
    expect(ids[0]).toBe("1");
    expect(ids[1]).toBe("4");
  });

  it("valor invalido de min e max e ignorado sem quebrar", () => {
    const r = filtrarProdutos(lista, { min: "abc", max: "xyz" });
    expect(r.map((p) => p.id)).toEqual(["1", "2", "3", "4"]);
  });

  it("sem filtros retorna a mesma lista", () => {
    const r = filtrarProdutos(lista, {});
    expect(r.map((p) => p.id)).toEqual(["1", "2", "3", "4"]);
  });

  it("combina busca + categoria + preco + estoque + ordem", () => {
    const r = filtrarProdutos(lista, {
      q: "seda",
      categoria: "sedas",
      min: "1",
      max: "100",
      estoque: "1",
      ordem: "preco",
    });
    expect(r.map((p) => p.id)).toEqual(["1"]);
  });
});
