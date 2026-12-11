import { createCategory, deleteCategory, getCategories, reorderCategories, updateCategory } from "@/lib/categories";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function CategoriasPage({ searchParams }: { searchParams: Promise<{ salvo?: string; removido?: string; erro?: string }> }) {
  const { salvo, removido, erro } = await searchParams;
  const cats = await getCategories();

  async function createAction(formData: FormData) {
    "use server";
    const name = String(formData.get("name") ?? "").trim();
    const slug = String(formData.get("slug") ?? "").trim() || name.toLowerCase().replace(/\s+/g, "-");
    const parentId = String(formData.get("parentId") ?? "") || undefined;
    const position = Number(formData.get("position") ?? 0);
    if (!name || !slug) return redirect("/admin/categorias?erro=sem-dados");
    await createCategory({ name, slug, parentId, position });
    redirect("/admin/categorias?salvo=1");
  }

  async function updateAction(formData: FormData) {
    "use server";
    const id = String(formData.get("id") ?? "");
    const name = String(formData.get("name") ?? "").trim();
    const slug = String(formData.get("slug") ?? "").trim();
    const parentId = String(formData.get("parentId") ?? "") || undefined;
    const position = Number(formData.get("position") ?? 0);
    if (!id) return redirect("/admin/categorias");
    await updateCategory(id, { name: name || undefined, slug: slug || undefined, parentId, position });
    redirect("/admin/categorias?salvo=1");
  }

  async function deleteAction(formData: FormData) {
    "use server";
    const id = String(formData.get("id") ?? "");
    if (!id) return redirect("/admin/categorias");
    const result = await deleteCategory(id);
    if (!result.ok) {
      redirect(`/admin/categorias?erro=${encodeURIComponent(result.error ?? "")}`);
    }
    redirect("/admin/categorias?removido=1");
  }

  async function reorderAction(formData: FormData) {
    "use server";
    const ids = formData.getAll("id");
    const positions = formData.getAll("position");
    const order = ids.map((id, i) => ({ id: String(id), position: Number(positions[i] ?? 0) }));
    await reorderCategories(order);
    redirect("/admin/categorias?salvo=1");
  }

  return (
    <>
      <h1 className="text-2xl font-extrabold">Categorias</h1>
      <p className="mt-2 text-xl text-muted">Gerencie categorias e subcategorias do menu principal.</p>
      {salvo && <p role="status" className="alert alert-ok mt-3">Salvo.</p>}
      {removido && <p role="status" className="alert alert-ok mt-3">Removido.</p>}
      {erro && <p role="alert" className="alert alert-erro mt-3">{erro}</p>}

      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Nova categoria</h2>
        <form action={createAction} className="mt-4 grid gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="text-muted block mb-1">Nome</label>
            <input name="name" className="input" placeholder="Ex: Sedas" required />
          </div>
          <div>
            <label className="text-muted block mb-1">Slug</label>
            <input name="slug" className="input" placeholder="sedas" />
          </div>
          <div>
            <label className="text-muted block mb-1">Categoria pai</label>
            <select name="parentId" className="input">
              <option value="">Nenhuma (categoria principal)</option>
              {cats.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <label className="text-muted block mb-1">Posição</label>
            <input name="position" type="number" defaultValue="0" className="input" />
          </div>
          <button type="submit" className="btn-primary">Criar categoria</button>
        </form>
      </section>

      <section className="card mt-6 p-6">
        <h2 className="text-base font-bold mb-4">Categorias existentes</h2>
        <form action={reorderAction} className="mt-4 space-y-3">
          {cats.map((c) => (
            <div key={c.id} className="flex items-center gap-3 border-b border-terra/30 pb-3">
              <input type="hidden" name="id" value={c.id} />
              <input type="hidden" name="position" defaultValue={String(c.position ?? 0)} className="w-16 input" />
              <span className="text-muted text-sm">{c.parentId ? "↳ " : ""}{c.name}</span>
              <div className="ml-auto flex gap-2">
                <form action={updateAction} className="inline">
                  <input type="hidden" name="id" value={c.id} />
                  <input name="name" defaultValue={c.name} className="input w-40" />
                  <input name="slug" defaultValue={c.slug} className="input w-32" />
                  <select name="parentId" className="input">
                    <option value="">Nenhuma</option>
                    {cats.map((x) => (x.id !== c.id ? <option key={x.id} value={x.id}>{x.name}</option> : null))}
                  </select>
                  <button type="submit" className="btn-secondary text-xs">Salvar</button>
                </form>
                <form action={deleteAction} className="inline">
                  <input type="hidden" name="id" value={c.id} />
                  <button type="submit" className="btn-secondary text-xs text-rose-600">Excluir</button>
                </form>
              </div>
            </div>
          ))}
          {cats.length === 0 && <p className="text-muted">Nenhuma categoria cadastrada.</p>}
          <button type="submit" className="btn-primary">Salvar ordem</button>
        </form>
      </section>

      <p className="mt-6 text-muted">
        <Link href="/admin" className="font-semibold underline underline-offset-4 hover:text-leaf">← Voltar ao painel</Link>
      </p>
    </>
  );
}
