export type CategoryId = "sedas" | "filtros" | "isqueiros" | "acessorios";
export type ArtKey = "seda" | "filtro" | "isqueiro" | "bandeja" | "grinder" | "piteira" | "estojo" | "tesoura" | "slick" | "cuia";

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategoryId;
  description: string;
  /** Como o produto é vendido, por exemplo "pacote com 150" */
  unit: string;
  price: number;
  stock: number;
  art: ArtKey;
  image: string;
  available: boolean;
  /** Destaque na home (mais vendidos) */
  featured: boolean;
}

export interface CartItem {
  productId: string;
  name: string;
  unit: string;
  price: number;
  quantity: number;
  stock: number;
}

export interface Config {
  heroTitle: string;
  heroSubtitle: string;
  couponCode: string;
  couponDiscount: number;
  couponMinSubtotal: number;
}
