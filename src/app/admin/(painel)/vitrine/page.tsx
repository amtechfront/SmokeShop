import { getBanners, createBanner, deleteBanner, updateBanner } from "@/lib/banners";
import { getSiteSettings, setSiteSetting, getKitConfig } from "@/lib/site-settings";
import type { SiteSettings } from "@/types";
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import AdminKitConfigForm from "@/components/AdminKitConfigForm";
import { requireAdmin } from "@/lib/auth";
import { getPaymentMode, isWhatsappMode } from "@/lib/payment-mode";
import {
  validarCampo,
  coletarErros,
  ehUrlValida,
  MAX_CURTO,
  MAX_LONGO,
} from "@/lib/validacao-campos";

type Erros = Record<string, string>;

// ---------------------------------------------------------------------------
// Ações do servidor (novas seções do Pacote 2)
// ---------------------------------------------------------------------------

export async function salvarMarca(formData: FormData) {
  "use server";
  await requireAdmin();
  const storeName = String(formData.get("store_name") ?? "").trim();
  const storeSuffix = String(formData.get("store_suffix") ?? "").trim();
  const storeSlogan = String(formData.get("store_slogan") ?? "").trim();
  const storeFavicon = String(formData.get("store_favicon") ?? "").trim();
  const storePrimaryColor = String(formData.get("store_primary_color") ?? "").trim();

  const erros = coletarErros([
    { key: "store_name", valor: storeName, opts: { max: MAX_CURTO, obrigatorio: true } },
    { key: "store_suffix", valor: storeSuffix, opts: { max: 20, obrigatorio: true } },
    { key: "store_slogan", valor: storeSlogan, opts: { max: MAX_LONGO } },
    { key: "store_favicon", valor: storeFavicon, opts: { url: true } },
    { key: "store_primary_color", valor: storePrimaryColor, opts: { hex: true, obrigatorio: true } },
  ]);
  if (Object.keys(erros).length) {
    redirect(`/admin/vitrine?erro=marca&erros=${encodeURIComponent(JSON.stringify(erros))}`);
  }

  await setSiteSetting("store_name", storeName);
  await setSiteSetting("store_suffix", storeSuffix);
  await setSiteSetting("store_slogan", storeSlogan);
  await setSiteSetting("store_favicon", storeFavicon);
  await setSiteSetting("store_primary_color", storePrimaryColor);

  revalidatePath("/");
  revalidatePath("/produtos");
  redirect("/admin/vitrine?salvo=marca");
}

export async function salvarContato(formData: FormData) {
  "use server";
  await requireAdmin();
  const whatsappNumber = String(formData.get("whatsapp_number") ?? "").trim();
  const instagramUrl = String(formData.get("instagram_url") ?? "").trim();
  const storeFacebook = String(formData.get("store_facebook") ?? "").trim();
  const supportEmail = String(formData.get("support_email") ?? "").trim();
  const storeContactEmail = String(formData.get("store_contact_email") ?? "").trim();
  const cnpj = String(formData.get("cnpj") ?? "").trim();

  const erros = coletarErros([
    { key: "whatsapp_number", valor: whatsappNumber, opts: { digitos: true, max: 20 } },
    { key: "instagram_url", valor: instagramUrl, opts: { max: MAX_CURTO } },
    { key: "store_facebook", valor: storeFacebook, opts: { url: true, max: MAX_CURTO } },
    { key: "support_email", valor: supportEmail, opts: { email: true, max: MAX_CURTO } },
    { key: "store_contact_email", valor: storeContactEmail, opts: { email: true, max: MAX_CURTO } },
    { key: "cnpj", valor: cnpj, opts: { max: 30 } },
  ]);
  if (Object.keys(erros).length) {
    redirect(`/admin/vitrine?erro=contato&erros=${encodeURIComponent(JSON.stringify(erros))}`);
  }

  await setSiteSetting("whatsapp_number", whatsappNumber);
  await setSiteSetting("instagram_url", instagramUrl);
  await setSiteSetting("store_facebook", storeFacebook);
  await setSiteSetting("support_email", supportEmail);
  await setSiteSetting("store_contact_email", storeContactEmail);
  await setSiteSetting("cnpj", cnpj);

  revalidatePath("/");
  redirect("/admin/vitrine?salvo=contato");
}

export async function salvarSEO(formData: FormData) {
  "use server";
  await requireAdmin();
  const siteTitle = String(formData.get("site_title") ?? "").trim();
  const siteDescription = String(formData.get("site_description") ?? "").trim();
  const siteKeywords = String(formData.get("site_keywords") ?? "").trim();

  const erros = coletarErros([
    { key: "site_title", valor: siteTitle, opts: { max: MAX_CURTO, obrigatorio: true } },
    { key: "site_description", valor: siteDescription, opts: { max: MAX_LONGO } },
    { key: "site_keywords", valor: siteKeywords, opts: { max: MAX_LONGO } },
  ]);
  if (Object.keys(erros).length) {
    redirect(`/admin/vitrine?erro=seo&erros=${encodeURIComponent(JSON.stringify(erros))}`);
  }

  await setSiteSetting("site_title", siteTitle);
  await setSiteSetting("site_description", siteDescription);
  await setSiteSetting("site_keywords", siteKeywords);

  revalidatePath("/");
  revalidatePath("/produtos");
  revalidatePath("/produto/[slug]");
  redirect("/admin/vitrine?salvo=seo");
}

export async function salvarHomeTextos(formData: FormData) {
  "use server";
  await requireAdmin();
  const heroTitle = String(formData.get("hero_title") ?? "").trim();
  const heroSubtitle = String(formData.get("hero_subtitle") ?? "").trim();
  const howItWorksStep3Text = String(formData.get("how_it_works_step3_text") ?? "").trim();

  const erros = coletarErros([
    { key: "hero_title", valor: heroTitle, opts: { max: MAX_CURTO, obrigatorio: true } },
    { key: "hero_subtitle", valor: heroSubtitle, opts: { max: MAX_CURTO, obrigatorio: true } },
    { key: "how_it_works_step3_text", valor: howItWorksStep3Text, opts: { max: MAX_LONGO } },
  ]);
  if (Object.keys(erros).length) {
    redirect(`/admin/vitrine?erro=home-textos&erros=${encodeURIComponent(JSON.stringify(erros))}`);
  }

  await setSiteSetting("hero_title", heroTitle);
  await setSiteSetting("hero_subtitle", heroSubtitle);
  await setSiteSetting("how_it_works_step3_text", howItWorksStep3Text);

  revalidatePath("/");
  redirect("/admin/vitrine?salvo=home-textos");
}

export async function salvarRodapeETopo(formData: FormData) {
  "use server";
  await requireAdmin();
  const footerText = String(formData.get("footer_text") ?? "").trim();
  const headerAlert = String(formData.get("header_alert") ?? "").trim();

  const erros = coletarErros([
    { key: "footer_text", valor: footerText, opts: { max: MAX_LONGO } },
    { key: "header_alert", valor: headerAlert, opts: { max: MAX_LONGO } },
  ]);
  if (Object.keys(erros).length) {
    redirect(`/admin/vitrine?erro=rodape-topo&erros=${encodeURIComponent(JSON.stringify(erros))}`);
  }

  await setSiteSetting("footer_text", footerText);
  await setSiteSetting("header_alert", headerAlert);

  revalidatePath("/");
  redirect("/admin/vitrine?salvo=rodape-topo");
}

export async function salvarAgeGate(formData: FormData) {
  "use server";
  await requireAdmin();
  const ageGateEnabled = formData.get("age_gate_enabled") === "1";
  const ageGateTitle = String(formData.get("age_gate_title") ?? "").trim();
  const ageGateText = String(formData.get("age_gate_text") ?? "").trim();
  const ageGateBadgeText = String(formData.get("age_gate_badge_text") ?? "").trim();
  const ageGateDeniedTitle = String(formData.get("age_gate_denied_title") ?? "").trim();
  const ageGateDeniedText = String(formData.get("age_gate_denied_text") ?? "").trim();

  const erros = coletarErros([
    { key: "age_gate_title", valor: ageGateTitle, opts: { max: MAX_CURTO, obrigatorio: true } },
    { key: "age_gate_text", valor: ageGateText, opts: { max: MAX_LONGO } },
    { key: "age_gate_badge_text", valor: ageGateBadgeText, opts: { max: MAX_CURTO } },
    { key: "age_gate_denied_title", valor: ageGateDeniedTitle, opts: { max: MAX_CURTO } },
    { key: "age_gate_denied_text", valor: ageGateDeniedText, opts: { max: MAX_LONGO } },
  ]);
  if (Object.keys(erros).length) {
    redirect(`/admin/vitrine?erro=agegate&erros=${encodeURIComponent(JSON.stringify(erros))}`);
  }

  await setSiteSetting("age_gate_enabled", ageGateEnabled ? "1" : "0");
  await setSiteSetting("age_gate_title", ageGateTitle);
  await setSiteSetting("age_gate_text", ageGateText);
  await setSiteSetting("age_gate_badge_text", ageGateBadgeText);
  await setSiteSetting("age_gate_denied_title", ageGateDeniedTitle);
  await setSiteSetting("age_gate_denied_text", ageGateDeniedText);

  revalidatePath("/");
  redirect("/admin/vitrine?salvo=agegate");
}

export async function salvarListaJson(formData: FormData) {
  "use server";
  await requireAdmin();
  const key = String(formData.get("key") ?? "").trim();
  const json = String(formData.get("json") ?? "").trim();

  if (!key) redirect("/admin/vitrine");

  let parsed: unknown;
  try {
    parsed = JSON.parse(json || "[]");
  } catch {
    redirect(`/admin/vitrine?erro=lista-json&erros=${encodeURIComponent(JSON.stringify({ json: "JSON inválido." }))}`);
  }

  if (!Array.isArray(parsed)) {
    redirect(`/admin/vitrine?erro=lista-json&erros=${encodeURIComponent(JSON.stringify({ json: "O valor deve ser uma lista (array)." }))}`);
  }

  await setSiteSetting(key as keyof SiteSettings, json);
  revalidatePath("/");
  redirect("/admin/vitrine?salvo=lista-json");
}

export async function restaurarPadrao(formData: FormData) {
  "use server";
  await requireAdmin();
  const secao = String(formData.get("secao") ?? "").trim();

  const DEFAULTS: Record<string, string> = {
    store_name: "Smoke",
    store_suffix: "Shop",
    store_slogan: "",
    store_favicon: "/favicon.svg",
    store_primary_color: "#17110b",
    whatsapp_number: "",
    instagram_url: "",
    store_facebook: "",
    support_email: "",
    store_contact_email: "",
    cnpj: "",
    site_title: "Smoke Shop",
    site_description: "Sedas, filtros e artigos de tabacaria com estilo roots. Monte a sacola e finalize o pedido pelo WhatsApp.",
    site_keywords: "seda, filtro, piteira, dichavador, isqueiro, cinzeiro, tabacaria, artigos de fumo",
    footer_text: "Venda proibida para menores de 18 anos. © 2026 {store_name}{store_suffix}.",
    header_alert: "Somente maiores de 18 anos. Venda de produtos de tabacaria proibida para menores.",
    hero_title: "Tudo para a sua sessão em um só lugar.",
    hero_subtitle: "Sedas, filtros e artigos de tabacaria",
    how_it_works_step3_text: "Frete para todos os CEPs do Brasil, entrega combinada com você. Maiores de 18 anos.",
    age_gate_enabled: "1",
    age_gate_title: "Você tem 18 anos ou mais?",
    age_gate_text: "Este site vende artigos de tabacaria e é só para maiores de 18 anos.",
    age_gate_badge_text: "Só para maiores de 18 anos",
    age_gate_denied_title: "Entrada só para maiores de 18 anos",
    age_gate_denied_text: "Sentimos muito, mas este site é só para quem tem 18 anos ou mais.",
    marquee_items_json: JSON.stringify([
      "Sedas", "Filtros", "Isqueiros", "Acessórios", "Pedido pelo WhatsApp", "Entrega combinada com você", "Só para maiores de 18 anos",
    ]),
    trust_items_json: JSON.stringify([
      { label: "Pedido pelo WhatsApp", icon: "💬" },
      { label: "Entrega combinada com você", icon: "🚚" },
      { label: "Só para maiores de 18 anos", icon: "🔞" },
    ]),
    faqs_json: JSON.stringify([
      { id: "kit", question: "Como funciona o Monte o seu kit?", answer: "No Monte o seu kit você escolhe os produtos que quer (seda, filtro, isqueiro, piteira e outros acessórios) e monta a sua sacola personalizada. Quando chegar ao valor do desconto ou brinde válido para o seu estado, o benefício é aplicado automaticamente. Atenção: os descontos do kit não acumulam com cupons de desconto extras — valide qual oferece mais vantagem antes de finalizar o pedido." },
      { id: "frete", question: "Como é o cálculo de frete e o prazo de entrega?", answer: "O frete é calculado pelo seu CEP no checkout, com base nas faixas de região (Norte, Nordeste, Centro-Oeste, Sudeste, Sul). O prazo varia conforme a região e a transportadora. Em compras dentro do estado quando aplicável, o frete pode ser grátis — confira a regra no carrinho antes de finalizar. O pagamento é feito pelo Mercado Pago (Pix ou Cartão) e o rastreio é liberado após o envio." },
      { id: "pagamento", question: "Posso pagar com Pix ou Cartão?", answer: "Sim. O pagamento é processado pelo Mercado Pago, aceitando Pix à vista ou cartão de crédito (com parcelamento, quando disponível). Após a confirmação do pagamento, seu pedido entra em produção e você recebe o código de rastreio por e-mail/WhatsApp." },
      { id: "idade", question: "Preciso ter 18 anos para comprar?", answer: "Sim. Este site vende produtos de tabacaria e o acesso é restrito a maiores de 18 anos. Na primeira visita, você é perguntado se tem 18 anos ou mais. Se não tiver, não poderá navegar pela loja nem finalizar compras." },
      { id: "estoque", question: "O que acontece se um produto esgotar enquanto estou comprando?", answer: "O estoque é atualizado em tempo real. Se um produto esgotar enquanto você preenche a sacola, ele será removido automaticamente no checkout e você será avisado. Produtos com estoque baixo (últimas unidades) são sinalizados com o selo “Últimas X”." },
      { id: "trocas", question: "Posso trocar ou devolver um produto?", answer: "Sim. Você tem 30 dias para solicitar a primeira troca, grátis, desde que o produto esteja em condições originais de uso. Entre em contato pelo WhatsApp ou e-mail de suporte para iniciar a troca. O atendimento combina a coleta ou devolução com você." },
      { id: "sacola", question: "Como monto a sacola e finalizo o pedido?", answer: "Escolha os produtos nas páginas de categoria ou no Monte o seu kit, adicione à sacola com a quantidade desejada e revise o resumo. No carrinho, você vê o total, o frete calculado pelo CEP e as opções de pagamento. Para finalizar, toque em “Pedir pelo WhatsApp” ou “Pagar com Pix ou Cartão” — o pedido sai pronto com um código e a entrega é combinada com você." },
    ]),
  };

  const chaves: Record<string, string[]> = {
    marca: ["store_name", "store_suffix", "store_slogan", "store_favicon", "store_primary_color"],
    contato: ["whatsapp_number", "instagram_url", "store_facebook", "support_email", "store_contact_email", "cnpj"],
    seo: ["site_title", "site_description", "site_keywords"],
    "home-textos": ["hero_title", "hero_subtitle", "how_it_works_step3_text"],
    "rodape-topo": ["footer_text", "header_alert"],
    agegate: ["age_gate_enabled", "age_gate_title", "age_gate_text", "age_gate_badge_text", "age_gate_denied_title", "age_gate_denied_text"],
    letreiro: ["marquee_items_json"],
    confianca: ["trust_items_json"],
    faq: ["faqs_json"],
  };

  const alvo = secao === "todos" ? Object.keys(DEFAULTS) : (chaves[secao] ?? []);
  for (const k of alvo) {
    if (k in DEFAULTS) {
      await setSiteSetting(k as keyof SiteSettings, DEFAULTS[k]);
    }
  }

  revalidatePath("/");
  revalidatePath("/produtos");
  redirect(`/admin/vitrine?salvo=padrao&secao=${secao}`);
}

async function salvarFrete(formData: FormData) {
  "use server";
  await requireAdmin();
  const key = String(formData.get("key") ?? "");
  const value = String(formData.get("value") ?? "");
  await setSiteSetting(key as keyof SiteSettings, value);
  revalidatePath("/");
  redirect("/admin/vitrine?salvo=frete");
}

async function salvarCupom(formData: FormData) {
  "use server";
  await requireAdmin();
  const key = String(formData.get("key") ?? "");
  const value = String(formData.get("value") ?? "");
  await setSiteSetting(key as keyof SiteSettings, value);
  revalidatePath("/");
  redirect("/admin/vitrine?salvo=cupom");
}

async function updateSettingAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const key = String(formData.get("key") ?? "");
  const value = String(formData.get("value") ?? "");
  if (!key) return redirect("/admin/vitrine");
  await setSiteSetting(key as keyof SiteSettings, value);
  revalidatePath("/");
  redirect("/admin/vitrine?salvo=1");
}

async function createBannerAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const title = String(formData.get("title") ?? "");
  const imageDesktop = String(formData.get("imageDesktop") ?? "");
  const imageMobile = String(formData.get("imageMobile") ?? "");
  const linkUrl = String(formData.get("linkUrl") ?? "");
  const position = Number(formData.get("position") ?? 0);
  const active = formData.get("active") === "on";
  if (!title) return redirect("/admin/vitrine?erro=sem-titulo");
  await createBanner({ title, imageDesktop, imageMobile, linkUrl, position, active });
  redirect("/admin/vitrine?salvo=1");
}

async function updateBannerAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const active = formData.get("active") === "on";
  if (!id) return redirect("/admin/vitrine");
  await updateBanner(id, { active });
  redirect("/admin/vitrine?salvo=1");
}

async function deleteBannerAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return redirect("/admin/vitrine");
  await deleteBanner(id);
  redirect("/admin/vitrine?removido=1");
}

export default async function VitrinePage({
  searchParams,
}: { searchParams: Promise<{ salvo?: string; removido?: string; erro?: string; secao?: string; erros?: string }> }) {
  const { salvo, removido, erro, secao, erros } = await searchParams;
  const banners = await getBanners();
  const settings = await getSiteSettings();
  const kitConfig = await getKitConfig();

  const errosParse: Erros = erros ? (() => { try { return JSON.parse(erros); } catch { return {}; } })() : {};

  function defaultValue(key: keyof SiteSettings, placeholder?: string) {
    const v = String(settings[key] ?? "");
    return v || placeholder || "";
  }

  return (
    <>
      <h1 className="text-2xl font-extrabold">Aparência / Vitrine</h1>
      <p className="mt-2 text-xl text-muted">Edite a vitrine da loja sem mexer no código.</p>
      {salvo && <p role="status" className="alert alert-ok mt-3">Salvo.</p>}
      {removido && <p role="status" className="alert alert-ok mt-3">Removido.</p>}
      {erro && secao && (
        <p role="alert" className="alert alert-erro mt-3">
          Erro ao salvar {secao}. Corriga os campos destacados.
        </p>
      )}

      {/* ================= MARCA ================= */}
      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Marca / Identidade visual</h2>
        <p className="text-sm text-muted mb-4">Nome da loja, sufixo, slogan, favicon e cor principal.</p>
        <form action={salvarMarca} className="mt-4 grid gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label className={`text-muted block mb-1 ${errosParse.store_name ? "text-rose-600" : ""}`}>Nome da loja</label>
            <input name="store_name" defaultValue={defaultValue("storeName")} className={`input ${errosParse.store_name ? "border-rose-600" : ""}`} placeholder="Smoke" required />
            {errosParse.store_name && <p className="text-xs text-rose-600 mt-1">{errosParse.store_name}</p>}
          </div>
          <div>
            <label className={`text-muted block mb-1 ${errosParse.store_suffix ? "text-rose-600" : ""}`}>Sufixo</label>
            <input name="store_suffix" defaultValue={defaultValue("storeSuffix")} className={`input ${errosParse.store_suffix ? "border-rose-600" : ""}`} placeholder="Shop" required />
            {errosParse.store_suffix && <p className="text-xs text-rose-600 mt-1">{errosParse.store_suffix}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className={`text-muted block mb-1 ${errosParse.store_slogan ? "text-rose-600" : ""}`}>Slogan</label>
            <input name="store_slogan" defaultValue={defaultValue("storeSlogan", "Ex: Loja de artigos de fumo")} className={`input ${errosParse.store_slogan ? "border-rose-600" : ""}`} />
            {errosParse.store_slogan && <p className="text-xs text-rose-600 mt-1">{errosParse.store_slogan}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className={`text-muted block mb-1 ${errosParse.store_favicon ? "text-rose-600" : ""}`}>Favicon (URL)</label>
            <input name="store_favicon" defaultValue={defaultValue("storeFavicon", "/favicon.svg")} className={`input ${errosParse.store_favicon ? "border-rose-600" : ""}`} />
            {errosParse.store_favicon && <p className="text-xs text-rose-600 mt-1">{errosParse.store_favicon}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className={`text-muted block mb-1 ${errosParse.store_primary_color ? "text-rose-600" : ""}`}>Cor principal (hex)</label>
            <input name="store_primary_color" type="color" defaultValue={defaultValue("storePrimaryColor", "#17110b")} className={`input h-10 ${errosParse.store_primary_color ? "border-rose-600" : ""}`} />
            {errosParse.store_primary_color && <p className="text-xs text-rose-600 mt-1">{errosParse.store_primary_color}</p>}
          </div>
          <div className="sm:col-span-2 flex items-end"><button type="submit" className="btn-primary">Salvar marca</button></div>
          <div className="sm:col-span-2 flex items-end"><form action={restaurarPadrao} className="inline"><input type="hidden" name="secao" value="marca" /><button type="submit" className="btn-secondary text-xs">Restaurar padrão</button></form></div>
        </form>
      </section>

      {/* ================= CONTATO ================= */}
      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Contato e redes</h2>
        {isWhatsappMode() && !settings.whatsappNumber && (
          <div role="alert" className="alert mt-4 alert-erro">
            O modo de pagamento é WhatsApp, mas o número de WhatsApp não está configurado. Os clientes verão a mensagem &quot;Esta loja ainda não está recebendo pedidos&quot; no checkout. Configure o número abaixo para ativar pedidos.
          </div>
        )}
        <p className="text-sm text-muted mb-4">WhatsApp, e-mail, CNPJ, Instagram e Facebook.</p>
        <form action={salvarContato} className="mt-4 grid gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label className={`text-muted block mb-1 ${errosParse.whatsapp_number ? "text-rose-600" : ""}`}>WhatsApp (número, só dígitos)</label>
            <input name="whatsapp_number" defaultValue={defaultValue("whatsappNumber", "5511999999999")} className={`input ${errosParse.whatsapp_number ? "border-rose-600" : ""}`} placeholder="5511999999999" />
            {errosParse.whatsapp_number && <p className="text-xs text-rose-600 mt-1">{errosParse.whatsapp_number}</p>}
            <p className="text-xs text-muted mt-1">Quando vazio, o botão de WhatsApp não aparece no site.</p>
          </div>
          <div>
            <label className={`text-muted block mb-1 ${errosParse.support_email ? "text-rose-600" : ""}`}>E-mail de suporte</label>
            <input name="support_email" defaultValue={defaultValue("supportEmail", "contato@loja.com")} className={`input ${errosParse.support_email ? "border-rose-600" : ""}`} />
            {errosParse.support_email && <p className="text-xs text-rose-600 mt-1">{errosParse.support_email}</p>}
          </div>
          <div>
            <label className={`text-muted block mb-1 ${errosParse.store_contact_email ? "text-rose-600" : ""}`}>E-mail de contato (loja)</label>
            <input name="store_contact_email" defaultValue={defaultValue("storeContactEmail", "contato@loja.com")} className={`input ${errosParse.store_contact_email ? "border-rose-600" : ""}`} />
            {errosParse.store_contact_email && <p className="text-xs text-rose-600 mt-1">{errosParse.store_contact_email}</p>}
          </div>
          <div>
            <label className={`text-muted block mb-1 ${errosParse.cnpj ? "text-rose-600" : ""}`}>CNPJ / Razão social</label>
            <input name="cnpj" defaultValue={defaultValue("cnpj", "00.000.000/0000-00")} className={`input ${errosParse.cnpj ? "border-rose-600" : ""}`} />
            {errosParse.cnpj && <p className="text-xs text-rose-600 mt-1">{errosParse.cnpj}</p>}
          </div>
          <div>
            <label className={`text-muted block mb-1 ${errosParse.instagram_url ? "text-rose-600" : ""}`}>Instagram (URL)</label>
            <input name="instagram_url" defaultValue={defaultValue("instagramUrl", "https://instagram.com/loja")} className={`input ${errosParse.instagram_url ? "border-rose-600" : ""}`} />
            {errosParse.instagram_url && <p className="text-xs text-rose-600 mt-1">{errosParse.instagram_url}</p>}
          </div>
          <div>
            <label className={`text-muted block mb-1 ${errosParse.store_facebook ? "text-rose-600" : ""}`}>Facebook (URL)</label>
            <input name="store_facebook" defaultValue={defaultValue("storeFacebook", "https://facebook.com/loja")} className={`input ${errosParse.store_facebook ? "border-rose-600" : ""}`} />
            {errosParse.store_facebook && <p className="text-xs text-rose-600 mt-1">{errosParse.store_facebook}</p>}
          </div>
          <div className="sm:col-span-2 flex items-end"><button type="submit" className="btn-primary">Salvar contato</button></div>
          <div className="sm:col-span-2 flex items-end"><form action={restaurarPadrao} className="inline"><input type="hidden" name="secao" value="contato" /><button type="submit" className="btn-secondary text-xs">Restaurar padrão</button></form></div>
        </form>
      </section>

      {/* ================= SEO ================= */}
      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">SEO / Metadados</h2>
        <p className="text-sm text-muted mb-4">Título, descrição e palavras-chave do site.</p>
        <form action={salvarSEO} className="mt-4 grid gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label className={`text-muted block mb-1 ${errosParse.site_title ? "text-rose-600" : ""}`}>Título do site</label>
            <input name="site_title" defaultValue={defaultValue("siteTitle", "Minha Loja")} className={`input ${errosParse.site_title ? "border-rose-600" : ""}`} required />
            {errosParse.site_title && <p className="text-xs text-rose-600 mt-1">{errosParse.site_title}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className={`text-muted block mb-1 ${errosParse.site_description ? "text-rose-600" : ""}`}>Descrição</label>
            <textarea name="site_description" defaultValue={defaultValue("siteDescription")} className={`input ${errosParse.site_description ? "border-rose-600" : ""}`} rows={3} />
            {errosParse.site_description && <p className="text-xs text-rose-600 mt-1">{errosParse.site_description}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className={`text-muted block mb-1 ${errosParse.site_keywords ? "text-rose-600" : ""}`}>Palavras-chave</label>
            <input name="site_keywords" defaultValue={defaultValue("siteKeywords", "exemplo, produtos, loja")} className={`input ${errosParse.site_keywords ? "border-rose-600" : ""}`} />
            {errosParse.site_keywords && <p className="text-xs text-rose-600 mt-1">{errosParse.site_keywords}</p>}
          </div>
          <div className="sm:col-span-2 flex items-end"><button type="submit" className="btn-primary">Salvar SEO</button></div>
          <div className="sm:col-span-2 flex items-end"><form action={restaurarPadrao} className="inline"><input type="hidden" name="secao" value="seo" /><button type="submit" className="btn-secondary text-xs">Restaurar padrão</button></form></div>
        </form>
      </section>

      {/* ================= TEXTOS DA HOME ================= */}
      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Textos da home</h2>
        <p className="text-sm text-muted mb-4">Título e subtítulo do Hero, passo 3 do &quot;Como funciona&quot;.</p>
        <form action={salvarHomeTextos} className="mt-4 grid gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label className={`text-muted block mb-1 ${errosParse.hero_title ? "text-rose-600" : ""}`}>Título do Hero</label>
            <input name="hero_title" defaultValue={defaultValue("heroTitle", "Tudo para a sua sessão em um só lugar.")} className={`input ${errosParse.hero_title ? "border-rose-600" : ""}`} required />
            {errosParse.hero_title && <p className="text-xs text-rose-600 mt-1">{errosParse.hero_title}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className={`text-muted block mb-1 ${errosParse.hero_subtitle ? "text-rose-600" : ""}`}>Subtítulo do Hero</label>
            <input name="hero_subtitle" defaultValue={defaultValue("heroSubtitle", "Sedas, filtros e artigos de tabacaria")} className={`input ${errosParse.hero_subtitle ? "border-rose-600" : ""}`} required />
            {errosParse.hero_subtitle && <p className="text-xs text-rose-600 mt-1">{errosParse.hero_subtitle}</p>}
          </div>
          <div className="sm:col-span-4">
            <label className={`text-muted block mb-1 ${errosParse.how_it_works_step3_text ? "text-rose-600" : ""}`}>Passo 3 — Como funciona</label>
            <textarea name="how_it_works_step3_text" defaultValue={defaultValue("howItWorksStep3Text")} className={`input ${errosParse.how_it_works_step3_text ? "border-rose-600" : ""}`} rows={3} />
            {errosParse.how_it_works_step3_text && <p className="text-xs text-rose-600 mt-1">{errosParse.how_it_works_step3_text}</p>}
          </div>
          <div className="sm:col-span-2 flex items-end"><button type="submit" className="btn-primary">Salvar textos da home</button></div>
          <div className="sm:col-span-2 flex items-end"><form action={restaurarPadrao} className="inline"><input type="hidden" name="secao" value="home-textos" /><button type="submit" className="btn-secondary text-xs">Restaurar padrão</button></form></div>
        </form>
      </section>

      {/* ================= RODAPÉ E AVISO DO TOPO ================= */}
      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Rodapé e aviso do topo</h2>
        <p className="text-sm text-muted mb-4">Texto do rodapé e aviso de maioridade no header.</p>
        <form action={salvarRodapeETopo} className="mt-4 grid gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label className={`text-muted block mb-1 ${errosParse.footer_text ? "text-rose-600" : ""}`}>Texto do rodapé</label>
            <textarea name="footer_text" defaultValue={defaultValue("footerText", "Venda proibida para menores de 18 anos.")} className={`input ${errosParse.footer_text ? "border-rose-600" : ""}`} rows={3} />
            {errosParse.footer_text && <p className="text-xs text-rose-600 mt-1">{errosParse.footer_text}</p>}
            <p className="text-xs text-muted mt-1">{'{store_name}'} e {'{store_suffix}'} para inserir o nome da loja.</p>
          </div>
          <div className="sm:col-span-2">
            <label className={`text-muted block mb-1 ${errosParse.header_alert ? "text-rose-600" : ""}`}>Aviso do topo (header)</label>
            <textarea name="header_alert" defaultValue={defaultValue("headerAlert", "Somente maiores de 18 anos.")} className={`input ${errosParse.header_alert ? "border-rose-600" : ""}`} rows={3} />
            {errosParse.header_alert && <p className="text-xs text-rose-600 mt-1">{errosParse.header_alert}</p>}
            <p className="text-xs text-muted mt-1">Quando vazio, o aviso não aparece no header.</p>
          </div>
          <div className="sm:col-span-2 flex items-end"><button type="submit" className="btn-primary">Salvar rodapé e topo</button></div>
          <div className="sm:col-span-2 flex items-end"><form action={restaurarPadrao} className="inline"><input type="hidden" name="secao" value="rodape-topo" /><button type="submit" className="btn-secondary text-xs">Restaurar padrão</button></form></div>
        </form>
      </section>

      {/* ================= AGE GATE ================= */}
      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">AgeGate (maioridade)</h2>
        <p className="text-sm text-muted mb-4">Ligar/desligar verificação de idade e textos do modal.</p>
        <form action={salvarAgeGate} className="mt-4 grid gap-3 sm:grid-cols-4">
          <div>
            <label className="text-muted block mb-1">Ativar verificação de idade</label>
            <select name="age_gate_enabled" className="input">
              <option value="1" defaultChecked={settings.ageGateEnabled}>Sim</option>
              <option value="0">Não</option>
            </select>
            <p className="text-xs text-muted mt-1">Quando desligado, nenhum conteúdo &quot;+18&quot; aparece no site.</p>
          </div>
          <div className="sm:col-span-2">
            <label className={`text-muted block mb-1 ${errosParse.age_gate_title ? "text-rose-600" : ""}`}>Título do modal</label>
            <input name="age_gate_title" defaultValue={defaultValue("ageGateTitle", "Você tem 18 anos ou mais?")} className={`input ${errosParse.age_gate_title ? "border-rose-600" : ""}`} required />
            {errosParse.age_gate_title && <p className="text-xs text-rose-600 mt-1">{errosParse.age_gate_title}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className={`text-muted block mb-1 ${errosParse.age_gate_text ? "text-rose-600" : ""}`}>Texto do modal</label>
            <textarea name="age_gate_text" defaultValue={defaultValue("ageGateText", "Este site vende artigos de tabacaria...")} className={`input ${errosParse.age_gate_text ? "border-rose-600" : ""}`} rows={3} />
            {errosParse.age_gate_text && <p className="text-xs text-rose-600 mt-1">{errosParse.age_gate_text}</p>}
          </div>
          <div>
            <label className={`text-muted block mb-1 ${errosParse.age_gate_badge_text ? "text-rose-600" : ""}`}>Selo &quot;+18&quot;</label>
            <input name="age_gate_badge_text" defaultValue={defaultValue("ageGateBadgeText", "Só para maiores de 18 anos")} className={`input ${errosParse.age_gate_badge_text ? "border-rose-600" : ""}`} />
            {errosParse.age_gate_badge_text && <p className="text-xs text-rose-600 mt-1">{errosParse.age_gate_badge_text}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className={`text-muted block mb-1 ${errosParse.age_gate_denied_title ? "text-rose-600" : ""}`}>Título negado</label>
            <input name="age_gate_denied_title" defaultValue={defaultValue("ageGateDeniedTitle", "Entrada só para maiores de 18 anos")} className={`input ${errosParse.age_gate_denied_title ? "border-rose-600" : ""}`} />
            {errosParse.age_gate_denied_title && <p className="text-xs text-rose-600 mt-1">{errosParse.age_gate_denied_title}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className={`text-muted block mb-1 ${errosParse.age_gate_denied_text ? "text-rose-600" : ""}`}>Texto negado</label>
            <textarea name="age_gate_denied_text" defaultValue={defaultValue("ageGateDeniedText", "Sentimos muito, mas este site é só para quem tem 18 anos ou mais.")} className={`input ${errosParse.age_gate_denied_text ? "border-rose-600" : ""}`} rows={3} />
            {errosParse.age_gate_denied_text && <p className="text-xs text-rose-600 mt-1">{errosParse.age_gate_denied_text}</p>}
          </div>
          <div className="sm:col-span-2 flex items-end"><button type="submit" className="btn-primary">Salvar AgeGate</button></div>
          <div className="sm:col-span-2 flex items-end"><form action={restaurarPadrao} className="inline"><input type="hidden" name="secao" value="agegate" /><button type="submit" className="btn-secondary text-xs">Restaurar padrão</button></form></div>
        </form>
      </section>

      {/* ================= LETREIRO ================= */}
      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Letreiro da home</h2>
        <p className="text-sm text-muted mb-4">Itens que rolam na faixa da home.</p>
        <form action={salvarListaJson} className="mt-4 grid gap-3 sm:grid-cols-4" onSubmit={(e) => {
          const inputs = Array.from(e.currentTarget.querySelectorAll(".marquee-item-input")) as HTMLInputElement[];
          const valores = inputs.map((el) => el.value.trim()).filter(Boolean);
          (e.currentTarget.querySelector('input[name="json"]') as HTMLInputElement).value = JSON.stringify(valores);
        }}>
          <input type="hidden" name="key" value="marquee_items_json" />
          <input type="hidden" name="json" />
          {(JSON.parse(settings.marqueeItemsJson ?? "[]") as string[]).map((item, i) => (
            <div key={i} className="flex gap-2 sm:col-span-2">
              <input name="marquee_item" defaultValue={String(item)} className="input marquee-item-input" placeholder="Ex: Sedas" />
              <button type="button" className="text-rose-600 text-sm underline" onClick={() => {}}>⨯</button>
            </div>
          ))}
          <div className="sm:col-span-2"><label className="text-muted block mb-1">Novo item</label><input name="novo_marquee_item" className="input" placeholder="Novo item do letreiro" /></div>
          <div className="sm:col-span-2 flex items-end"><button type="submit" className="btn-primary">Salvar letreiro</button></div>
          <div className="sm:col-span-2 flex items-end"><form action={restaurarPadrao} className="inline"><input type="hidden" name="secao" value="letreiro" /><button type="submit" className="btn-secondary text-xs">Restaurar padrão</button></form></div>
          {errosParse.marquee_items_json && <p className="text-xs text-rose-600 mt-1 sm:col-span-4">{errosParse.marquee_items_json}</p>}
        </form>
      </section>

      {/* ================= CONFIANÇA ================= */}
      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Barra de confiança</h2>
        <p className="text-sm text-muted mb-4">Itens exibidos abaixo do Hero e no rodapé.</p>
        <form action={salvarListaJson} className="mt-4 grid gap-3 sm:grid-cols-4" onSubmit={(e) => {
          const labels = Array.from(e.currentTarget.querySelectorAll(".trust-label")) as HTMLInputElement[];
          const icons = Array.from(e.currentTarget.querySelectorAll(".trust-icon")) as HTMLInputElement[];
          const json = JSON.stringify(labels.map((inp, i) => ({ label: inp.value.trim(), icon: icons[i]?.value.trim() || "" })).filter(Boolean));
          (e.currentTarget.querySelector('input[name="json"]') as HTMLInputElement).value = json;
        }}>
          <input type="hidden" name="key" value="trust_items_json" />
          <input type="hidden" name="json" />
          {(JSON.parse(settings.trustItemsJson ?? "[]") as Array<{ label: string; icon: string }>).map((item, i) => (
            <div key={i} className="flex gap-2 sm:col-span-3">
              <input name="trust_label" defaultValue={String(item.label ?? "")} className="input trust-label" placeholder="Ex: Pedido pelo WhatsApp" />
              <input name="trust_icon" defaultValue={String(item.icon ?? "")} className="input trust-icon w-20" placeholder="💬" />
            </div>
          ))}
          <div className="sm:col-span-2"><label className="text-muted block mb-1">Novo rótulo</label><input name="novo_trust_label" className="input" placeholder="Rótulo do item" /></div>
          <div className="sm:col-span-1"><label className="text-muted block mb-1">Ícone</label><input name="novo_trust_icon" className="input" placeholder="💬" /></div>
          <div className="sm:col-span-3 flex items-end"><button type="submit" className="btn-primary">Salvar confiança</button></div>
          <div className="sm:col-span-1 flex items-end"><form action={restaurarPadrao} className="inline"><input type="hidden" name="secao" value="confianca" /><button type="submit" className="btn-secondary text-xs">Restaurar padrão</button></form></div>
          {errosParse.trust_items_json && <p className="text-xs text-rose-600 mt-1 sm:col-span-4">{errosParse.trust_items_json}</p>}
        </form>
      </section>

      {/* ================= FAQ ================= */}
      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Perguntas frequentes (FAQ)</h2>
        <p className="text-sm text-muted mb-4">Itens da seção de perguntas frequentes da home.</p>
        <form action={salvarListaJson} className="mt-4 grid gap-3 sm:grid-cols-4" onSubmit={(e) => {
          const ids = Array.from(e.currentTarget.querySelectorAll(".faq-id")) as HTMLInputElement[];
          const questions = Array.from(e.currentTarget.querySelectorAll(".faq-question")) as HTMLInputElement[];
          const answers = Array.from(e.currentTarget.querySelectorAll(".faq-answer")) as HTMLTextAreaElement[];
          const json = JSON.stringify(ids.map((inp, i) => ({ id: inp.value.trim() || `faq-${i}`, question: questions[i]?.value.trim() || "", answer: answers[i]?.value.trim() || "" })));
          (e.currentTarget.querySelector('input[name="json"]') as HTMLInputElement).value = json;
        }}>
          <input type="hidden" name="key" value="faqs_json" />
          <input type="hidden" name="json" />
          {(JSON.parse(settings.faqsJson ?? "[]") as Array<{ id: string; question: string; answer: string }>).map((item, i) => (
            <div key={i} className="flex gap-2 sm:col-span-4 border-b border-terra/30 pb-3">
              <input name="faq_id" defaultValue={String(item.id ?? `faq-${i}`)} className="input faq-id w-24" placeholder="id" />
              <input name="faq_question" defaultValue={String(item.question ?? "")} className="input faq-question" placeholder="Pergunta" />
              <textarea name="faq_answer" defaultValue={String(item.answer ?? "")} className="input faq-answer" placeholder="Resposta" rows={2} />
            </div>
          ))}
          <div className="sm:col-span-1"><label className="text-muted block mb-1">id</label><input name="novo_faq_id" className="input w-24" placeholder="id" /></div>
          <div className="sm:col-span-1"><input name="novo_faq_question" className="input" placeholder="Pergunta" /></div>
          <div className="sm:col-span-2"><input name="novo_faq_answer" className="input" placeholder="Resposta" /></div>
          <div className="sm:col-span-4 flex items-end"><button type="submit" className="btn-primary">Salvar FAQ</button></div>
          <div className="sm:col-span-4 flex items-end"><form action={restaurarPadrao} className="inline"><input type="hidden" name="secao" value="faq" /><button type="submit" className="btn-secondary text-xs">Restaurar padrão</button></form></div>
          {errosParse.faqs_json && <p className="text-xs text-rose-600 mt-1 sm:col-span-4">{errosParse.faqs_json}</p>}
        </form>
      </section>

      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Barra de avisos (topo do site)</h2>
        <form action={updateSettingAction} className="mt-4 flex gap-3">
          <input type="hidden" name="key" value="top_bar_text" />
          <input name="value" defaultValue={settings.topBarText} className="input flex-1" placeholder="Frete grátis acima de R$ 299,00" />
          <button type="submit" className="btn-primary">Salvar aviso</button>
        </form>
      </section>

      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Modal de maioridade (+18)</h2>
        <form action={updateSettingAction} className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="text-muted block mb-1">Ativar verificação de idade</label>
            <select name="age_gate_enabled" className="input">
              <option value="1" defaultChecked={settings.ageGateEnabled}>Sim</option>
              <option value="0">Não</option>
            </select>
          </div>
          <div>
            <label className="text-muted block mb-1">Texto do modal</label>
            <input name="age_gate_text" defaultValue={settings.ageGateText} className="input" placeholder="Você tem 18 anos ou mais?" />
          </div>
          <button type="submit" className="btn-primary">Salvar maioridade</button>
        </form>
      </section>

      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Contato e redes sociais</h2>
        <form action={updateSettingAction} className="mt-4 grid gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="text-muted block mb-1">WhatsApp (flutuante)</label>
            <input name="whatsapp_number" defaultValue={settings.whatsappNumber} className="input" placeholder="5511999999999" />
          </div>
          <div>
            <label className="text-muted block mb-1">Instagram</label>
            <input name="instagram_url" defaultValue={settings.instagramUrl} className="input" placeholder="@loja" />
          </div>
          <div>
            <label className="text-muted block mb-1">E-mail</label>
            <input name="support_email" defaultValue={settings.supportEmail} className="input" placeholder="contato@loja.com" />
          </div>
          <div>
            <label className="text-muted block mb-1">CNPJ</label>
            <input name="cnpj" defaultValue={settings.cnpj} className="input" placeholder="00.000.000/0000-00" />
          </div>
          <button type="submit" className="btn-primary">Salvar contato</button>
        </form>
      </section>

      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Frete grátis</h2>
        <form action={updateSettingAction} className="mt-4 flex gap-3">
          <input type="hidden" name="key" value="free_shipping_min_cents" />
          <input
            name="value"
            type="number"
            defaultValue={settings.freeShippingMinCents}
            className="input w-48"
            placeholder="29900"
          />
          <span className="text-muted self-center">centavos (ex: 29900 = R$ 299,00)</span>
          <button type="submit" className="btn-primary">Salvar regra</button>
        </form>
      </section>

      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Modal de cupom (vitrine)</h2>
        <form action={updateSettingAction} className="mt-4 grid gap-3 sm:grid-cols-3">
          <div>
            <label className="text-muted block mb-1">Código do cupom</label>
            <input name="coupon_modal_code" defaultValue={settings.couponModalCode} className="input" placeholder="PRIMEIRACOMPRA" />
          </div>
          <div>
            <label className="text-muted block mb-1">Desconto (%)</label>
            <input name="coupon_modal_discount" type="number" defaultValue={settings.couponModalDiscount} className="input" />
          </div>
          <div>
            <label className="text-muted block mb-1">Subtotal mínimo (R$)</label>
            <input name="coupon_modal_min_subtotal" type="number" defaultValue={settings.couponModalMinSubtotal} className="input" />
          </div>
          <button type="submit" className="btn-primary">Salvar cupom da vitrine</button>
        </form>
      </section>

      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Banners da home</h2>
        <form action={createBannerAction} className="mt-4 grid gap-3 sm:grid-cols-5">
          <div className="sm:col-span-2">
            <label className="text-muted block mb-1">Título</label>
            <input name="title" className="input" required />
          </div>
          <div>
            <label className="text-muted block mb-1">Imagem desktop</label>
            <input name="imageDesktop" className="input" placeholder="/assets/banners/x.jpg" />
          </div>
          <div>
            <label className="text-muted block mb-1">Imagem mobile</label>
            <input name="imageMobile" className="input" placeholder="/assets/banners/mobile.jpg" />
          </div>
          <div>
            <label className="text-muted block mb-1">Link</label>
            <input name="linkUrl" className="input" placeholder="/produtos" />
          </div>
          <div className="flex items-end">
            <label className="text-muted block mb-1">Posição</label>
            <input name="position" type="number" defaultValue="0" className="input" />
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 text-muted">
              <input name="active" type="checkbox" defaultChecked={true} className="input" /> Ativo
            </label>
          </div>
          <button type="submit" className="btn-primary">Adicionar banner</button>
        </form>

        <table className="table mt-6">
          <thead>
            <tr><th scope="col">Título</th><th scope="col">Desktop</th><th scope="col">Mobile</th><th scope="col">Link</th><th scope="col">Pos.</th><th scope="col">Ativo</th><th scope="col"></th></tr>
          </thead>
          <tbody>
            {banners.map((b) => (
              <tr key={b.id}>
                <td>{b.title}</td>
                <td className="text-xs text-muted">{b.imageDesktop || "—"}</td>
                <td className="text-xs text-muted">{b.imageMobile || "—"}</td>
                <td className="text-xs text-muted">{b.linkUrl || "—"}</td>
                <td>{b.position}</td>
                <td>
                  <form action={updateBannerAction} className="flex items-center">
                    <input type="hidden" name="id" value={b.id} />
                    <input type="checkbox" name="active" defaultChecked={b.active} className="input" />
                  </form>
                </td>
                <td>
                  <form action={deleteBannerAction} className="inline">
                    <input type="hidden" name="id" value={b.id} />
                    <button type="submit" className="text-rose-600 text-sm underline">Excluir</button>
                  </form>
                </td>
              </tr>
            ))}
            {banners.length === 0 && (
              <tr><td colSpan={7} className="text-muted text-center py-4">Nenhum banner cadastrado.</td></tr>
            )}
          </tbody>
        </table>
      </section>

      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Configurações — Monte o seu Kit</h2>
        <p className="mt-2 text-sm text-muted">
          Ajuste os marcos de desconto, brinde e frete grátis estadual do
          configurador de kit. Os valores são salvos no banco e usados na
          página /monte-seu-kit.
        </p>
        <AdminKitConfigForm initialConfig={kitConfig} />
      </section>

      <p className="mt-6 text-muted">
        <Link href="/admin" className="font-semibold underline underline-offset-4 hover:text-leaf">← Voltar ao painel</Link>
      </p>
    </>
  );
}
