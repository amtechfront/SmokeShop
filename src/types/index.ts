export type Size = "P" | "M" | "G" | "GG" | "U";

export type ProductKind =
  | "seda"
  | "piteira"
  | "dichavador"
  | "isqueiro"
  | "cinzeiro"
  | "cachimpo"
  | "moedor";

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
  /** Tipo de produto para categorização */
  kind: ProductKind;
  /** Cor principal do produto (hex) */
  color: string;
  /** Cor secundária / destaque (hex) */
  accent: string;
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
