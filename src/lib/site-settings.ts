import "server-only";
import { type InArgs } from "@libsql/client";
import { getDb } from "@/lib/db";
import type { SiteSettings } from "@/types";
import type { KitConfig } from "@/types/kit-builder";
import { DEFAULT_KIT_CONFIG } from "@/types/kit-builder";

const KIT_CONFIG_KEY = "kit_config";

const DEFAULTS: SiteSettings = {
  freeShippingMinCents: 29900,
  ageGateEnabled: true,
  ageGateText: "Este site vende artigos de tabacaria e é só para maiores de 18 anos.",
  ageGateTitle: "Você tem 18 anos ou mais?",
  topBarText: "Frete grátis acima de R$ 299,00 · Envio para todo o Brasil",
  whatsappNumber: "5511999999999",
  instagramUrl: "",
  supportEmail: "",
  cnpj: "",
  couponModalCode: "PRIMEIRACOMPRA",
  couponModalDiscount: 5,
  couponModalMinSubtotal: 10000,
  // Marca / identidade visual (valores iniciais do SmokeShop)
  storeName: "Smoke",
  storeSuffix: "Shop",
  storeSlogan: "",
  storeLogo: "",
  storeFavicon: "/favicon.svg",
  storePrimaryColor: "#17110b",
  storeAccentColor: "#f2b705",
  // Contato / redes
  storeContactEmail: "",
  storeFacebook: "",
  // SEO / metadados
  siteTitle: "Smoke Shop",
  siteDescription: "Sedas, filtros e artigos de tabacaria com estilo roots. Monte a sacola e finalize o pedido pelo WhatsApp.",
  siteKeywords: "seda, filtro, piteira, dichavador, isqueiro, cinzeiro, tabacaria, artigos de fumo",
  // Textos legais / rodapé / header
  footerText: "Venda proibida para menores de 18 anos. © 2026 {store_name}{store_suffix}.",
  headerAlert: "Somente maiores de 18 anos. Venda de produtos de tabacaria proibida para menores.",
  // Hero / seções públicas
  heroTitle: "Tudo para a sua sessão em um só lugar.",
  heroSubtitle: "Sedas, filtros e muito mais.",
  // Perguntas frequentes (JSON)
  faqsJson: JSON.stringify([
    { id: "kit", question: "Como funciona o Monte o seu kit?", answer: "No Monte o seu kit você escolhe os produtos que quer (seda, filtro, isqueiro, piteira e outros acessórios) e monta a sua sacola personalizada. Quando chegar ao valor do desconto ou brinde válido para o seu estado, o benefício é aplicado automaticamente. Atenção: os descontos do kit não acumulam com cupons de desconto extras — valide qual oferece mais vantagem antes de finalizar o pedido." },
    { id: "frete", question: "Como é o cálculo de frete e o prazo de entrega?", answer: "O frete é calculado pelo seu CEP no checkout, com base nas faixas de região (Norte, Nordeste, Centro-Oeste, Sudeste, Sul). O prazo varia conforme a região e a transportadora. Em compras dentro do estado quando aplicável, o frete pode ser grátis — confira a regra no carrinho antes de finalizar. O pagamento é feito pelo Mercado Pago (Pix ou Cartão) e o rastreio é liberado após o envio." },
    { id: "pagamento", question: "Posso pagar com Pix ou Cartão?", answer: "Sim. O pagamento é processado pelo Mercado Pago, aceitando Pix à vista ou cartão de crédito (com parcelamento, quando disponível). Após a confirmação do pagamento, seu pedido entra em produção e você recebe o código de rastreio por e-mail/WhatsApp." },
    { id: "idade", question: "Preciso ter 18 anos para comprar?", answer: "Sim. Este site vende produtos de tabacaria e o acesso é restrito a maiores de 18 anos. Na primeira visita, você é perguntado se tem 18 anos ou mais. Se não tiver, não poderá navegar pela loja nem finalizar compras." },
    { id: "estoque", question: "O que acontece se um produto esgotar enquanto estou comprando?", answer: "O estoque é atualizado em tempo real. Se um produto esgotar enquanto você preenche a sacola, ele será removido automaticamente no checkout e você será avisado. Produtos com estoque baixo (últimas unidades) são sinalizados com o selo “Últimas X”." },
    { id: "trocas", question: "Posso trocar ou devolver um produto?", answer: "Sim. Você tem 30 dias para solicitar a primeira troca, grátis, desde que o produto esteja em condições originais de uso. Entre em contato pelo WhatsApp ou e-mail de suporte para iniciar a troca. O atendimento combina a coleta ou devolução com você." },
    { id: "sacola", question: "Como monto a sacola e finalizo o pedido?", answer: "Escolha os produtos nas páginas de categoria ou no Monte o seu kit, adicione à sacola com a quantidade desejada e revise o resumo. No carrinho, você vê o total, o frete calculado pelo CEP e as opções de pagamento. Para finalizar, toque em “Pedir pelo WhatsApp” ou “Pagar com Pix ou Cartão” — o pedido sai pronto com um código e a entrega é combinada com você." },
  ]),
  // Textos de maioridade (configuráveis)
  ageGateBadgeText: "Só para maiores de 18 anos",
  ageGateDeniedTitle: "Entrada só para maiores de 18 anos",
  ageGateDeniedText: "Sentimos muito, mas este site é só para quem tem 18 anos ou mais.",
  // Itens de confiança (JSON)
  trustItemsJson: JSON.stringify([
    { label: "Pedido pelo WhatsApp", icon: "💬" },
    { label: "Entrega combinada com você", icon: "🚚" },
    { label: "Só para maiores de 18 anos", icon: "🔞" },
  ]),
  // Itens do letreiro (JSON)
  marqueeItemsJson: JSON.stringify([
    "Sedas",
    "Filtros",
    "Isqueiros",
    "Acessórios",
    "Pedido pelo WhatsApp",
    "Entrega combinada com você",
    "Só para maiores de 18 anos",
  ]),
  // Passo 3 do "Como funciona"
  howItWorksStep3Text: "Frete para todos os CEPs do Brasil, entrega combinada com você. Maiores de 18 anos.",
};

const KEYS = Object.keys(DEFAULTS) as (keyof SiteSettings)[];

export async function getSiteSettings(): Promise<SiteSettings> {
  const db = await getDb();
  const res = await db.execute("SELECT key, value FROM site_settings", [] as InArgs);
  const map = new Map<string, string>();
  for (const r of res.rows as unknown[]) {
    const x = r as unknown as Record<string, unknown>;
    map.set(String(x.key), String(x.value));
  }
  const result: Record<string, string> = {};
  for (const key of KEYS) {
    const v = map.get(key);
    if (v !== undefined) result[key] = v;
  }
  return { ...DEFAULTS, ...result } as SiteSettings;
}

export async function setSiteSetting(key: keyof SiteSettings, value: string) {
  const db = await getDb();
  await db.execute(`INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, value] as InArgs);
}

export async function getSiteSetting(key: keyof SiteSettings): Promise<string> {
  const db = await getDb();
  const res = await db.execute("SELECT value FROM site_settings WHERE key = ?", [key] as InArgs);
  if (res.rows.length === 0) {
    return String(DEFAULTS[key] ?? "");
  }
  const x = res.rows[0] as unknown as Record<string, unknown>;
  return String(x.value);
}

/**
 * Configuração do "Monte o seu kit" persistida em site_settings (chave kit_config),
 * serializada como JSON. Retorna DEFAULT_KIT_CONFIG quando não houver valor salvo
 * ou o JSON estiver inválido.
 */
export async function getKitConfig(): Promise<KitConfig> {
  const db = await getDb();
  const res = await db.execute("SELECT value FROM site_settings WHERE key = ?", [KIT_CONFIG_KEY] as InArgs);
  if (res.rows.length === 0) return DEFAULT_KIT_CONFIG ?? ({} as KitConfig);
  const x = res.rows[0] as unknown as Record<string, unknown>;
  const raw = String(x.value ?? "");
  try {
    const parsed = JSON.parse(raw) as Partial<KitConfig>;
    return { ...(DEFAULT_KIT_CONFIG ?? ({} as KitConfig)), ...parsed };
  } catch {
    return DEFAULT_KIT_CONFIG ?? ({} as KitConfig);
  }
}

export async function setKitConfig(config: KitConfig): Promise<void> {
  const db = await getDb();
  await db.execute(
    `INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    [KIT_CONFIG_KEY, JSON.stringify(config)] as InArgs,
  );
}

