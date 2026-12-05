export type Size = "P" | "M" | "G" | "GG";

export type ArtKey =
  | "seda-king-slim"
  | "seda-king-regular"
  | "piteira-vidro"
  | "piteira-madeira"
  | "dichavador-metal"
  | "dichavador-acrilico"
  | "isqueiro-clipper"
  | "cinzeiro-vidro"
  | "cachimpo-vidro"
  | "moedor-eletrico";

export type StampPosition = "frente" | "costas";

export type ShirtColor = "preta" | "branca" | "cinza" | "off-white";

export interface Stamp {
  id: string;
  name: string;
  /** Chave do desenho em StampGlyph */
  glyph: string;
  image: string;
  active: boolean;
  /** Cor do item em fundo escuro */
  ink: string;
  /** Cor do item em fundo claro (mais fechada, para contraste) */
  inkLight: string;
}

export interface Customization {
  stampId: string;
  stampName: string;
  stampImage: string;
  shirtColor: ShirtColor;
  position: StampPosition;
  notes?: string;
}

export interface Variant {
  id: string;
  size: Size;
  color: string;
  stock: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  /** Caminho do SVG do produto em public/ */
  image: string;
  /** Chave do desenho SVG */
  art: ArtKey;
  /** Cor base do item (hex) */
  shirt: string;
  /** Cor secundária / destaque (hex) */
  ink: string;
  variants: Variant[];
  available: boolean;
}

export interface CartItem {
  productId: string;
  variantId: string;
  name: string;
  size: Size;
  price: number;
  quantity: number;
  stock: number;
  customization?: Customization;
}
