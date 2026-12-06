import { createCoupon, deleteCoupon, getCoupons, updateCoupon } from "@/lib/coupons";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function CuponsPage({ searchParams }: { searchParams: Promise<{ salvo?: string; removido?: string }> }) {
  const { salvo, removido } = await searchParams;
  const cupons = await getCoupons();

  async function createAction(formData: FormData) {
    const code = String(formData.get("code") ?? "").trim().toUpperCase();
    const type = String(formData.get("type") ?? "percent") as "percent" | "fixed";
    const valueCents = Number(formData.get("valueCents") ?? 0);
    const minSubtotalCents = Number(formData.get("minSubtotalCents") ?? 0);
    const maxUses = formData.get("maxUses") ? Number(formData.get("maxUses")) : undefined;
    const expiresAt = String(formData.get("expiresAt") ?? "") || undefined;
    if (!code) return redirect("/admin/cupons?erro=sem-codigo");
    await createCoupon({ code, type, valueCents, minSubtotalCents, maxUses, usedCount: 0, expiresAt, active: true });
    redirect("/admin/cupons?salvo=1");
  }

  async function updateAction(formData: FormData) {
    const code = String(formData.get("code") ?? "");
    const active = formData.get("active") === "on";
    if (!code) return redirect("/admin/cupons");
    await updateCoupon(code, { active });
    redirect("/admin/cupons?salvo=1");
  }

  async function deleteAction(formData: FormData) {
    const code = String(formData.get("code") ?? "");
    if (!code) return redirect("/admin/cupons");
    await deleteCoupon(code);
    redirect("/admin/cupons?removido=1");
  }

  return (
    <>
      <h1 className="text-2xl font-extrabold">Cupons de desconto</h1>
      <p className="mt-2 text-xl text-muted">Crie e gerencie cupons para uso no checkout.</p>
      {salvo && <p role="status" className="alert alert-ok mt-3">Salvo.</p>}
      {removido && <p role="status" className="alert alert-ok mt-3">Removido.</p>}

      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Novo cupom</h2>
        <form action={createAction} className="mt-4 grid gap-3 sm:grid-cols-5">
          <div>
            <label className="text-muted block mb-1">Código</label>
            <input name="code" className="input" placeholder="PRIMEIRACOMPRA" required />
          </div>
          <div>
            <label className="text-muted block mb-1">Tipo</label>
            <select name="type" className="input">
              <option value="percent">Percentual (%)</option>
              <option value="fixed">Valor fixo (R$)</option>
            </select>
          </div>
          <div>
            <label className="text-muted block mb-1">Valor</label>
            <input name="valueCents" type="number" defaultValue="5" className="input" required />
          </div>
          <div>
            <label className="text-muted block mb-1">Subtotal mínimo (R$)</label>
            <input name="minSubtotalCents" type="number" defaultValue="0" className="input" />
          </div>
          <div className="flex items-end">
            <button type="submit" className="btn-primary">Criar cupom</button>
          </div>
        </form>
      </section>

      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Cupons existentes</h2>
        <table className="table mt-4">
          <thead>
            <tr>
              <th scope="col">Código</th>
              <th scope="col">Tipo</th>
              <th scope="col">Valor</th>
              <th scope="col">Mín. subtotal</th>
              <th scope="col">Usos</th>
              <th scope="col">Válido até</th>
              <th scope="col">Ativo</th>
              <th scope="col"></th>
            </tr>
          </thead>
          <tbody>
            {cupons.map((c) => (
              <tr key={c.code}>
                <td className="font-bold">{c.code}</td>
                <td>{c.type === "percent" ? "%" : "R$"}</td>
                <td>{(c.valueCents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</td>
                <td>{(c.minSubtotalCents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</td>
                <td>{c.usedCount}{c.maxUses !== undefined ? ` / ${c.maxUses}` : ""}</td>
                <td>{c.expiresAt ?? "—"}</td>
                <td>
                  <form action={updateAction} className="flex items-center">
                    <input type="hidden" name="code" value={c.code} />
                    <input type="checkbox" name="active" defaultChecked={c.active} className="input" />
                  </form>
                </td>
                <td>
                  <form action={deleteAction} className="inline" onSubmit={(e: any) => { if (!confirm("Excluir este cupom?")) e.preventDefault(); }}>
                    <input type="hidden" name="code" value={c.code} />
                    <button type="submit" className="text-rose-600 text-sm underline">Excluir</button>
                  </form>
                </td>
              </tr>
            ))}
            {cupons.length === 0 && (
              <tr><td colSpan={8} className="text-muted text-center py-4">Nenhum cupom cadastrado.</td></tr>
            )}
          </tbody>
        </table>
      </section>

      <p className="mt-6 text-muted">
        <Link href="/admin" className="font-semibold underline underline-offset-4 hover:text-leaf">← Voltar ao painel</Link>
      </p>
    </>
  );
}
