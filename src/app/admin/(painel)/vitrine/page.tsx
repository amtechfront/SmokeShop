import { getBanners, createBanner, deleteBanner, updateBanner } from "@/lib/banners";
import { getSiteSettings, setSiteSetting, getKitConfig } from "@/lib/site-settings";
import { saveKitConfigJsonAction } from "@/app/admin/actions";
import type { SiteSettings } from "@/types";
import type { KitConfig } from "@/types/kit-builder";
import Link from "next/link";
import { redirect } from "next/navigation";
import AdminKitConfigForm from "@/components/AdminKitConfigForm";

export default async function VitrinePage({ searchParams }: { searchParams: Promise<{ salvo?: string; removido?: string }> }) {
  const { salvo, removido } = await searchParams;
  const banners = await getBanners();
  const settings = await getSiteSettings();
  const kitConfig = await getKitConfig();

  async function updateSettingAction(formData: FormData) {
    const key = String(formData.get("key") ?? "");
    const value = String(formData.get("value") ?? "");
    if (!key) return redirect("/admin/vitrine");
    await setSiteSetting(key as keyof SiteSettings, value);
    redirect("/admin/vitrine?salvo=1");
  }

  async function createBannerAction(formData: FormData) {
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
    const id = String(formData.get("id") ?? "");
    const active = formData.get("active") === "on";
    if (!id) return redirect("/admin/vitrine");
    await updateBanner(id, { active });
    redirect("/admin/vitrine?salvo=1");
  }

  async function deleteBannerAction(formData: FormData) {
    const id = String(formData.get("id") ?? "");
    if (!id) return redirect("/admin/vitrine");
    await deleteBanner(id);
    redirect("/admin/vitrine?removido=1");
  }

  return (
    <>
      <h1 className="text-2xl font-extrabold">Aparência / Vitrine</h1>
      <p className="mt-2 text-xl text-muted">Edite a vitrine da loja sem mexer no código.</p>
      {salvo && <p role="status" className="alert alert-ok mt-3">Salvo.</p>}
      {removido && <p role="status" className="alert alert-ok mt-3">Removido.</p>}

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
                  <form action={deleteBannerAction} className="inline" onSubmit={(e) => { if (!confirm("Remover banner?")) e.preventDefault(); }}>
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
