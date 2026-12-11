export type CategoryId = "sedas" | "filtros" | "isqueiros" | "acessorios";
export type ArtKey =
  | "seda"
  | "filtro"
  | "isqueiro"
  | "bandeja"
  | "grinder"
  | "piteira"
  | "estojo"
  | "tesoura"
  | "slick"
  | "cuia";

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategoryId;
  description: string;
  /** Como o produto é vendido, por exemplo "pacote com 150" */
  unit: string;
  price: number;
  /** Preço promocional (De/Por). Se undefined, não há promoção. */
  pricePromo?: number;
  sku: string;
  stock: number;
  /** Peso em gramas (para cálculo de frete) */
  weightG?: number;
  /** Dimensões em cm (para cálculo de frete) */
  widthCm?: number;
  heightCm?: number;
  depthCm?: number;
  categoryId?: string;
  art: ArtKey;
  image: string;
  /** URLs de imagens adicionais (galeria) */
  images: string[];
  /** Variações com estoque próprio (tamanho, sabor, cor, modelo) */
  variants: Array<{
    id: string;
    label: string;
    sku: string;
    priceCents: number;
    stock: number;
  }>;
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
  variantLabel?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId?: string;
  position: number;
}

export interface Coupon {
  code: string;
  type: "percent" | "fixed";
  valueCents: number;
  minSubtotalCents: number;
  maxUses?: number;
  usedCount: number;
  expiresAt?: string;
  active: boolean;
}

export interface Banner {
  id: string;
  title: string;
  imageDesktop: string;
  imageMobile: string;
  linkUrl: string;
  position: number;
  active: boolean;
}

export interface SiteSettings {
  freeShippingMinCents: number;
  ageGateEnabled: boolean;
  ageGateText: string;
  ageGateTitle: string;
  topBarText: string;
  whatsappNumber: string;
  instagramUrl: string;
  supportEmail: string;
  cnpj: string;
  couponModalCode: string;
  couponModalDiscount: number;
  couponModalMinSubtotal: number;
  // Marca / identidade visual
  storeName: string;
  storeSuffix: string;
  storeSlogan: string;
  storeLogo: string;
  storeFavicon: string;
  storePrimaryColor: string;
  storeAccentColor: string;
  // Contato / redes
  storeContactEmail: string;
  storeFacebook: string;
  // SEO / metadados
  siteTitle: string;
  siteDescription: string;
  siteKeywords: string;
  // Textos legais / rodapé / header
  footerText: string;
  headerAlert: string;
  // Hero / seções públicas
  heroTitle: string;
  heroSubtitle: string;
  // Perguntas frequentes (JSON)
  faqsJson: string;
  // Textos de maioridade (configuráveis)
  ageGateBadgeText: string;
  ageGateDeniedTitle: string;
  ageGateDeniedText: string;
  // Itens de confiança (JSON)
  trustItemsJson: string;
  // Itens do letreiro (JSON)
  marqueeItemsJson: string;
  // Passo 3 do "Como funciona" (texto com referência à maioridade)
  howItWorksStep3Text: string;
}

export interface AuditLog {
  id: number;
  action: string;
  targetId: string;
  details: string;
  ip: string;
  createdAt: string;
}

export interface Order {
  id: string;
  channel: string;
  status: string;
  totalCents: number;
  trackingCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  stockApplied: boolean;
  stockRestored: boolean;
  createdAt: string;
  paidAt?: string;
  items: OrderItem[];
}

export interface OrderItem {
  id: number;
  orderId: string;
  productId: string;
  productName: string;
  unit: string;
  quantity: number;
  unitCents: number;
  variantLabel: string;
}

export interface Config {
  heroTitle: string;
  heroSubtitle: string;
  couponCode: string;
  couponDiscount: number;
  couponMinSubtotal: number;
}
