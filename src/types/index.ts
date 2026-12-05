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

export interface Stamp {
  id: string;
  name: string;
  glyph: string;
  image: string;
  active: boolean;
  ink: string;
  ink_light: string;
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
  image: string;
  art: ArtKey;
  shirt: string;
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
}
