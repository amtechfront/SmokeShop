export type Size = "P" | "M" | "G" | "GG";

export const PRODUCT_COLORS: Record<string, { label: string; hex: string; light: boolean }> = {
  verde: { label: "Verde", hex: "#166534", light: false },
  preto: { label: "Preto", hex: "#15181f", light: false },
  transparente: { label: "Transparente", hex: "#e2e8f0", light: true },
  madeira: { label: "Madeira", hex: "#78350f", light: false },
  dourado: { label: "Dourado", hex: "#b45309", light: false },
  azul: { label: "Azul", hex: "#1d4ed8", light: false },
};

export const SIZES: Size[] = ["P", "M", "G", "GG"];
export const MAX_QTY_PER_LINE = 10;
