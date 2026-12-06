import type { CategoryId } from "@/types";

export const CATEGORIES: { id: CategoryId; label: string; ink: string }[] = [
  { id: "sedas", label: "Sedas", ink: "#f2b705" },
  { id: "filtros", label: "Filtros", ink: "#2f9e4f" },
  { id: "isqueiros", label: "Isqueiros", ink: "#d7352b" },
  { id: "acessorios", label: "Acessórios", ink: "#7b3fa8" },
];

export const ART_KEYS = ["seda", "filtro", "isqueiro", "bandeja", "grinder", "piteira", "estojo"] as const;

export const MAX_QTY_PER_LINE = 20;

export function getCategory(id: string) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}
