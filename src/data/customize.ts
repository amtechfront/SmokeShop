export type Size = "P" | "M" | "G" | "GG" | "U";

export const SIZES: Size[] = ["P", "M", "G", "GG", "U"];
export const MAX_QTY_PER_LINE = 10;

/**
 * Cores dos produtos de tabacaria.
 * São usadas como cor de fundo/acento nos SVGs e cards.
 */
export const PRODUCT_COLORS: Record<string, { label: string; hex: string; light: boolean }> = {
  verde: { label: "Verde", hex: "#166534", light: false },
  preto: { label: "Preto", hex: "#15181f", light: false },
  transparente: { label: "Transparente", hex: "#e2e8f0", light: true },
  madeira: { label: "Madeira", hex: "#78350f", light: false },
  dourado: { label: "Dourado", hex: "#b45309", light: false },
  azul: { label: "Azul", hex: "#1d4ed8", light: false },
  prata: { label: "Prateado", hex: "#9ca3af", light: false },
  cinza: { label: "Cinza", hex: "#475569", light: false },
};
