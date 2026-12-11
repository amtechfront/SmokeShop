import "server-only";
import { getSiteSettings } from "@/lib/site-settings";

export interface StoreConfig {
  name: string;
  suffix: string;
  slogan: string;
  logo: string;
  favicon: string;
  primaryColor: string;
  accentColor: string;
  whatsappNumber: string;
  contactEmail: string;
  cnpj: string;
  instagram: string;
  facebook: string;
  siteTitle: string;
  siteDescription: string;
  siteKeywords: string;
  footerText: string;
  headerAlert: string;
  ageGateTitle: string;
  ageGateText: string;
  ageGateEnabled: boolean;
  heroTitle: string;
  heroSubtitle: string;
  faqs: Array<{ id: string; question: string; answer: string }>;
  // Textos de maioridade (configuráveis)
  ageGateBadgeText: string;
  ageGateDeniedTitle: string;
  ageGateDeniedText: string;
  // Itens de confiança (JSON)
  trustItems: Array<{ label: string; icon: string }>;
  // Itens do letreiro (JSON)
  marqueeItems: string[];
  // Passo 3 do "Como funciona"
  howItWorksStep3Text: string;
}

/** Valores iniciais do SmokeShop. Usados como fallback quando a chave não existe no banco. */
const DEFAULTS: StoreConfig = {
  name: "Smoke",
  suffix: "Shop",
  slogan: "",
  logo: "",
  favicon: "/favicon.svg",
  primaryColor: "#17110b",
  accentColor: "#f2b705",
  whatsappNumber: "",
  contactEmail: "",
  cnpj: "",
  instagram: "",
  facebook: "",
  siteTitle: "Smoke Shop",
  siteDescription:
    "Sedas, filtros e artigos de tabacaria com estilo roots. Monte a sacola e finalize o pedido pelo WhatsApp.",
  siteKeywords:
    "seda, filtro, piteira, dichavador, isqueiro, cinzeiro, tabacaria, artigos de fumo",
  footerText: "Venda proibida para menores de 18 anos. © 2026 {store_name}{store_suffix}.",
  headerAlert:
    "Somente maiores de 18 anos. Venda de produtos de tabacaria proibida para menores.",
  ageGateTitle: "Você tem 18 anos ou mais?",
  ageGateText: "Este site vende artigos de tabacaria e é só para maiores de 18 anos.",
  ageGateEnabled: true,
  heroTitle: "Tudo para a sua sessão em um só lugar.",
  heroSubtitle: "Sedas, filtros e muito mais.",
  faqs: [
    {
      id: "kit",
      question: "Como funciona o Monte o seu kit?",
      answer:
        "No Monte o seu kit você escolhe os produtos que quer (seda, filtro, isqueiro, piteira e outros acessórios) e monta a sua sacola personalizada. Quando chegar ao valor do desconto ou brinde válido para o seu estado, o benefício é aplicado automaticamente. Atenção: os descontos do kit não acumulam com cupons de desconto extras — valide qual oferece mais vantagem antes de finalizar o pedido.",
    },
    {
      id: "frete",
      question: "Como é o cálculo de frete e o prazo de entrega?",
      answer:
        "O frete é calculado pelo seu CEP no checkout, com base nas faixas de região (Norte, Nordeste, Centro-Oeste, Sudeste, Sul). O prazo varia conforme a região e a transportadora. Em compras dentro do estado quando aplicável, o frete pode ser grátis — confira a regra no carrinho antes de finalizar. O pagamento é feito pelo Mercado Pago (Pix ou Cartão) e o rastreio é liberado após o envio.",
    },
    {
      id: "pagamento",
      question: "Posso pagar com Pix ou Cartão?",
      answer:
        "Sim. O pagamento é processado pelo Mercado Pago, aceitando Pix à vista ou cartão de crédito (com parcelamento, quando disponível). Após a confirmação do pagamento, seu pedido entra em produção e você recebe o código de rastreio por e-mail/WhatsApp.",
    },
    {
      id: "idade",
      question: "Preciso ter 18 anos para comprar?",
      answer:
        "Sim. Este site vende produtos de tabacaria e o acesso é restrito a maiores de 18 anos. Na primeira visita, você é perguntado se tem 18 anos ou mais. Se não tiver, não poderá navegar pela loja nem finalizar compras.",
    },
    {
      id: "estoque",
      question: "O que acontece se um produto esgotar enquanto estou comprando?",
      answer:
        "O estoque é atualizado em tempo real. Se um produto esgotar enquanto você preenche a sacola, ele será removido automaticamente no checkout e você será avisado. Produtos com estoque baixo (últimas unidades) são sinalizados com o selo “Últimas X”.",
    },
    {
      id: "trocas",
      question: "Posso trocar ou devolver um produto?",
      answer:
        "Sim. Você tem 30 dias para solicitar a primeira troca, grátis, desde que o produto esteja em condições originais de uso. Entre em contato pelo WhatsApp ou e-mail de suporte para iniciar a troca. O atendimento combina a coleta ou devolução com você.",
    },
    {
      id: "sacola",
      question: "Como monto a sacola e finalizo o pedido?",
      answer:
        "Escolha os produtos nas páginas de categoria ou no Monte o seu kit, adicione à sacola com a quantidade desejada e revise o resumo. No carrinho, você vê o total, o frete calculado pelo CEP e as opções de pagamento. Para finalizar, toque em “Pedir pelo WhatsApp” ou “Pagar com Pix ou Cartão” — o pedido sai pronto com um código e a entrega é combinada com você.",
    },
  ],
  // Textos de maioridade (configuráveis)
  ageGateBadgeText: "Só para maiores de 18 anos",
  ageGateDeniedTitle: "Entrada só para maiores de 18 anos",
  ageGateDeniedText: "Sentimos muito, mas este site é só para quem tem 18 anos ou mais.",
  // Itens de confiança (JSON)
  trustItems: [
    { label: "Pedido pelo WhatsApp", icon: "💬" },
    { label: "Entrega combinada com você", icon: "🚚" },
    { label: "Só para maiores de 18 anos", icon: "🔞" },
  ],
  // Itens do letreiro (JSON)
  marqueeItems: [
    "Sedas",
    "Filtros",
    "Isqueiros",
    "Acessórios",
    "Pedido pelo WhatsApp",
    "Entrega combinada com você",
    "Só para maiores de 18 anos",
  ],
  // Passo 3 do "Como funciona"
  howItWorksStep3Text: "Frete para todos os CEPs do Brasil, entrega combinada com você. Maiores de 18 anos.",
};

/**
 * Único ponto de leitura da configuração da loja.
 * Todos os valores vêm da tabela site_settings (banco), com fallback nos DEFAULTS acima.
 * Para uma loja nova, basta alterar os valores no banco (ou via admin) sem tocar no código.
 */
export async function getStoreConfig(): Promise<StoreConfig> {
  const settings = await getSiteSettings();
  const name = settings.storeName ?? DEFAULTS.name;
  const suffix = settings.storeSuffix ?? DEFAULTS.suffix;

  const faqsRaw = settings.faqsJson?.trim();
  let faqs = DEFAULTS.faqs;
  if (faqsRaw) {
    try {
      const parsed = JSON.parse(faqsRaw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        faqs = parsed;
      }
    } catch {
      // Ignora JSON inválido e usa os defaults
    }
  }

  return {
    name,
    suffix,
    slogan: settings.storeSlogan ?? DEFAULTS.slogan,
    logo: settings.storeLogo ?? DEFAULTS.logo,
    favicon: settings.storeFavicon ?? DEFAULTS.favicon,
    primaryColor: settings.storePrimaryColor ?? DEFAULTS.primaryColor,
    accentColor: settings.storeAccentColor ?? DEFAULTS.accentColor,
    whatsappNumber: settings.whatsappNumber ?? DEFAULTS.whatsappNumber,
    contactEmail: settings.storeContactEmail ?? DEFAULTS.contactEmail,
    cnpj: settings.cnpj ?? DEFAULTS.cnpj,
    instagram: settings.instagramUrl ?? DEFAULTS.instagram,
    facebook: settings.storeFacebook ?? DEFAULTS.facebook,
    siteTitle: settings.siteTitle ?? DEFAULTS.siteTitle,
    siteDescription: settings.siteDescription ?? DEFAULTS.siteDescription,
    siteKeywords: settings.siteKeywords ?? DEFAULTS.siteKeywords,
    footerText: (settings.footerText ?? DEFAULTS.footerText)
      .replace("{store_name}", name)
      .replace("{store_suffix}", suffix),
    headerAlert: settings.headerAlert ?? DEFAULTS.headerAlert,
    ageGateTitle: settings.ageGateTitle ?? DEFAULTS.ageGateTitle,
    ageGateText: settings.ageGateText ?? DEFAULTS.ageGateText,
    ageGateEnabled: settings.ageGateEnabled !== false,
    heroTitle: settings.heroTitle ?? DEFAULTS.heroTitle,
    heroSubtitle: settings.heroSubtitle ?? DEFAULTS.heroSubtitle,
    faqs,
    // Textos de maioridade (configuráveis)
    ageGateBadgeText: settings.ageGateBadgeText ?? DEFAULTS.ageGateBadgeText,
    ageGateDeniedTitle: settings.ageGateDeniedTitle ?? DEFAULTS.ageGateDeniedTitle,
    ageGateDeniedText: settings.ageGateDeniedText ?? DEFAULTS.ageGateDeniedText,
    // Itens de confiança (JSON)
    trustItems: (() => {
      const raw = settings.trustItemsJson?.trim();
      if (!raw) return DEFAULTS.trustItems;
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        // Ignora JSON inválido e usa os defaults
      }
      return DEFAULTS.trustItems;
    })(),
    // Itens do letreiro (JSON)
    marqueeItems: (() => {
      const raw = settings.marqueeItemsJson?.trim();
      if (!raw) return DEFAULTS.marqueeItems;
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        // Ignora JSON inválido e usa os defaults
      }
      return DEFAULTS.marqueeItems;
    })(),
    // Passo 3 do "Como funciona"
    howItWorksStep3Text: settings.howItWorksStep3Text ?? DEFAULTS.howItWorksStep3Text,
  };
}
