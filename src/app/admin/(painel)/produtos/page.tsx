import { createProductAction, deleteProductAction, duplicateProductAction, updateProductAction } from "@/app/admin/actions";
import { ART_KEYS, CATEGORIES } from "@/data/categories";
import { getProducts } from "@/lib/catalog";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { Product } from "@/types";

function id(prefix: string, f: string) {
  return `${prefix}-${f}`;
}

function currencyInput(value?: number) {
  if (!value) return "";
  return (value / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 });
}

function Fields({ p, prefix }: { p?: Product; prefix: string }) {
  const isEdit = !!p;
  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="lg:col-span-2">
        <label htmlFor={id(prefix, "name")} className="text-muted block mb-1">Nome</label>
        <input id={id(prefix, "name")} name="name" defaultValue={p?.name ?? ""} maxLength={60} required className="input mt-1" />
      </div>
      <div>
        <label htmlFor={id(prefix, "sku")} className="text-muted block mb-1">SKU</label>
        <input id={id(prefix, "sku")} name="sku" defaultValue={p?.sku ?? ""} maxLength={40} className="input mt-1" />
      </div>
      <div>
        <label htmlFor={id(prefix, "unit")} className="text-muted block mb-1">Como é vendido</label>
        <input id={id(prefix, "unit")} name="unit" defaultValue={p?.unit ?? ""} maxLength={40} placeholder="pacote com 150" required className="input mt-1" />
      </div>
      <div>
        <label htmlFor={id(prefix, "price")} className="text-muted block mb-1">Preço (R$)</label>
        <input id={id(prefix, "price")} name="price" inputMode="decimal" defaultValue={currencyInput(p?.price)} required className="input mt-1" />
      </div>
      <div>
        <label htmlFor={id(prefix, "pricePromo")} className="text-muted block mb-1">Preço promocional (R$)</label>
        <input id={id(prefix, "pricePromo")} name="pricePromo" inputMode="decimal" defaultValue={currencyInput(p?.pricePromo)} className="input mt-1" />
        <span className="text-xs text-muted">De/Por — deixe vazio se não houver promoção</span>
      </div>
      <div>
        <label htmlFor={id(prefix, "category")} className="text-muted block mb-1">Categoria</label>
        <select id={id(prefix, "category")} name="category" defaultValue={p?.category} required className="input mt-1">
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={id(prefix, "categoryId")} className="text-muted block mb-1">Categoria pai (opcional)</label>
        <select id={id(prefix, "categoryId")} name="categoryId" defaultValue={p?.categoryId ?? ""} className="input mt-1">
          <option value="">Nenhuma</option>
        </select>
      </div>
      <div>
        <label htmlFor={id(prefix, "art")} className="text-muted block mb-1">Desenho (arte)</label>
        <select id={id(prefix, "art")} name="art" defaultValue={p?.art} required className="input mt-1">
          {ART_KEYS.map((k) => (
            <option key={k} value={k}>{k}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={id(prefix, "stock")} className="text-muted block mb-1">Estoque</label>
        <input id={id(prefix, "stock")} name="stock" type="number" min={0} defaultValue={p?.stock ?? 0} required className="input mt-1" />
      </div>
      <div>
        <label htmlFor={id(prefix, "weightG")} className="text-muted block mb-1">Peso (g)</label>
        <input id={id(prefix, "weightG")} name="weightG" type="number" min={0} defaultValue={p?.weightG ?? ""} className="input mt-1" />
      </div>
      <div>
        <label htmlFor={id(prefix, "widthCm")} className="text-muted block mb-1">Largura (cm)</label>
        <input id={id(prefix, "widthCm")} name="widthCm" type="number" min={0} defaultValue={p?.widthCm ?? ""} className="input mt-1" />
      </div>
      <div>
        <label htmlFor={id(prefix, "heightCm")} className="text-muted block mb-1">Altura (cm)</label>
        <input id={id(prefix, "heightCm")} name="heightCm" type="number" min={0} defaultValue={p?.heightCm ?? ""} className="input mt-1" />
      </div>
      <div>
        <label htmlFor={id(prefix, "depthCm")} className="text-muted block mb-1">Profundidade (cm)</label>
        <input id={id(prefix, "depthCm")} name="depthCm" type="number" min={0} defaultValue={p?.depthCm ?? ""} className="input mt-1" />
      </div>
      <div className="lg:col-span-2">
        <label htmlFor={id(prefix, "image")} className="text-muted block mb-1">Imagem principal</label>
        <input id={id(prefix, "image")} name="image" defaultValue={p?.image ?? ""} placeholder="/assets/produtos/xxx.svg" className="input mt-1" />
      </div>
      <div className="lg:col-span-2">
        <label htmlFor={id(prefix, "images_json")} className="text-muted block mb-1">Imagens adicionais (JSON)</label>
        <textarea id={id(prefix, "images_json")} name="images_json" defaultValue={p?.images ? JSON.stringify(p.images) : "[]"} rows={2} className="input mt-1" placeholder='["/assets/img1.jpg", "/assets/img2.jpg"]' />
      </div>
      <div className="lg:col-span-2">
        <label htmlFor={id(prefix, "variants_json")} className="text-muted block mb-1">Variações (JSON)</label>
        <textarea id={id(prefix, "variants_json")} name="variants_json" defaultValue={p?.variants ? JSON.stringify(p.variants) : "[]"} rows={2} className="input mt-1" placeholder='[{"id":"tamanho-p","label":"P","sku":"...","priceCents":500,"stock":10}]' />
      </div>
      <div className="sm:col-span-2 lg:col-span-4">
        <label htmlFor={id(prefix, "desc")} className="text-muted block mb-1">Descrição</label>
        <textarea id={id(prefix, "desc")} name="description" defaultValue={p?.description ?? ""} maxLength={400} rows={3} className="input mt-1" />
      </div>
      <div className="flex items-end gap-2">
        <label className="flex items-center gap-2 text-muted">
          <input id={id(prefix, "featured")} name="featured" type="checkbox" defaultChecked={p?.featured} className="input" />
          Destaque na home (mais vendidos)
        </label>
      </div>
      <div className="flex items-end gap-2">
        <label className="flex items-center gap-2 text-muted">
          <input id={id(prefix, "available")} name="available" type="checkbox" defaultChecked={p?.available ?? true} className="input" />
          À venda (ativo)
        </label>
      </div>
    </div>
  );
}

export default async function ProdutosPage({ searchParams }: { searchParams: Promise<{ salvo?: string; erro?: string; removido?: string; duplicado?: string }> }) {
  const { salvo, erro, removido, duplicado } = await searchParams;
  const products = await getProducts();

  async function createAction(formData: FormData) {
    "use server";
    return redirect("/admin/produtos");
  }

  async function updateAction(formData: FormData) {
    "use server";
    return redirect("/admin/produtos");
  }

  async function deleteAction(formData: FormData) {
    "use server";
    return redirect("/admin/produtos");
  }

  async function duplicateAction(formData: FormData) {
    "use server";
    return redirect("/admin/produtos");
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold">Produtos</h1>
          <p className="mt-2 text-xl text-muted">SKU, preço, estoque, variações e disponibilidade de cada produto.</p>
        </div>
        <Link href="/" className="btn-secondary">Ver a loja</Link>
      </div>

      {erro && <p role="alert" className="alert mb-6">Erro ao salvar o produto. Verifique os campos.</p>}
      {salvo && <p role="status" className="alert alert-ok mb-6">Produto salvo.</p>}
      {removido && <p role="status" className="alert alert-ok mb-6">Produto removido.</p>}
      {duplicado && <p role="status" className="alert alert-ok mb-6">Produto duplicado.</p>}

      <form action={createProductAction} className="card mt-6 p-5">
        <h2 className="text-base font-bold mb-4">Novo produto</h2>
        <Fields prefix="novo" />
        <button type="submit" className="btn-primary mt-5">Adicionar produto</button>
      </form>

      <div className="mt-6 space-y-5">
        {products.map((p) => (
          <form key={p.id} action={updateProductAction} className="card p-5">
            <input type="hidden" name="id" value={p.id} />
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-bold">{p.name}</h2>
                <span className="text-muted text-sm">{p.sku}</span>
              </div>
              {salvo === p.id && <span className="text-xs bg-folha/20 text-folha-700 px-2 py-1 rounded">Salvo</span>}
            </div>
            <Fields p={p} prefix={p.id} />
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2">
                <input type="checkbox" name="available" defaultChecked={p.available} className="input" />
                À venda
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="featured" defaultChecked={p.featured} className="input" />
                Destaque
              </label>
              <button type="submit" className="btn-primary">Salvar</button>
              <button formAction={duplicateProductAction} type="submit" className="btn-secondary">
                <input type="hidden" name="id" value={p.id} />
                Duplicar
              </button>
              <form action={deleteProductAction} className="ml-2 inline" onSubmit={(e: any) => { if (!confirm("Remover este produto?")) e.preventDefault(); }}>
                <input type="hidden" name="id" value={p.id} />
                <button type="submit" className="btn-secondary text-rose-600">Remover</button>
              </form>
            </div>
          </form>
        ))}
        {products.length === 0 && (
          <p className="text-muted text-center py-8">Nenhum produto cadastrado.</p>
        )}
      </div>

      <p className="mt-6 text-muted">
        <Link href="/admin" className="font-semibold underline underline-offset-4 hover:text-leaf">← Voltar ao painel</Link>
      </p>
    </>
  );
}
