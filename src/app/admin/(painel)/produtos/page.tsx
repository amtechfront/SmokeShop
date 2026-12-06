import { createProductAction, deleteProductAction, updateProductAction } from "@/app/admin/actions";
import { ART_KEYS, CATEGORIES } from "@/data/categories";
import { getProducts } from "@/lib/catalog";
import type { Product } from "@/types";

function Fields({ p, prefix }: { p?: Product; prefix: string }) {
  const id = (f: string) => `${prefix}-${f}`;
  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="lg:col-span-2"><label htmlFor={id("name")} className="text-muted">Nome</label><input id={id("name")} name="name" defaultValue={p?.name} maxLength={60} required className="input mt-1" /></div>
      <div><label htmlFor={id("unit")} className="text-muted">Como é vendido</label><input id={id("unit")} name="unit" defaultValue={p?.unit} maxLength={40} placeholder="pacote com 150" required className="input mt-1" /></div>
      <div><label htmlFor={id("price")} className="text-muted">Preço (R$)</label><input id={id("price")} name="price" inputMode="decimal" defaultValue={p ? p.price.toFixed(2).replace(".", ",") : ""} required className="input mt-1" /></div>
      <div>
        <label htmlFor={id("category")} className="text-muted">Categoria</label>
        <select id={id("category")} name="category" defaultValue={p?.category} className="input mt-1">
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={id("art")} className="text-muted">Desenho</label>
        <select id={id("art")} name="art" defaultValue={p?.art} className="input mt-1">
          {ART_KEYS.map((k) => <option key={k} value={k}>{k}</option>)}
        </select>
      </div>
      <div><label htmlFor={id("stock")} className="text-muted">Estoque</label><input id={id("stock")} name="stock" type="number" min={0} defaultValue={p?.stock ?? 0} required className="input mt-1" /></div>
      <div><label htmlFor={id("image")} className="text-muted">Caminho da imagem (ex: /assets/produtos/xxx.svg)</label><input id={id("image")} name="image" defaultValue={p?.image ?? ""} placeholder="deixe vazio para usar o desenho" className="input mt-1" /></div>
      <div className="sm:col-span-2 lg:col-span-4"><label htmlFor={id("desc")} className="text-muted">Descrição</label><textarea id={id("desc")} name="description" defaultValue={p?.description} maxLength={400} rows={2} className="input mt-1" /></div>
    </div>
  );
}

export default async function ProdutosPage({ searchParams }: { searchParams: Promise<{ salvo?: string; erro?: string }> }) {
  const { salvo, erro } = await searchParams;
  const products = await getProducts();

  return (
    <>
      <h1 className="text-2xl font-extrabold">Produtos</h1>
      <p className="mt-2 text-xl text-muted">Preço, estoque e disponibilidade de cada produto. As mudanças aparecem na loja na hora.</p>
      {erro && <p role="alert" className="alert mt-6">Confira os campos: o preço precisa ser maior que zero e o estoque não pode ser negativo.</p>}

      <form action={createProductAction} className="card mt-6 p-5">
        <h2 className="text-base font-bold">Novo produto</h2>
        <Fields prefix="novo" />
        <button type="submit" className="btn-primary mt-5">Adicionar produto</button>
      </form>

      <div className="mt-6 space-y-5">
        {products.map((p) => (
          <form key={p.id} action={updateProductAction} className="card p-5">
            <input type="hidden" name="id" value={p.id} />
            <h2 className="text-base font-bold">{p.name}</h2>
            {salvo === p.id && <p role="status" className="alert alert-ok mt-3">Salvo.</p>}
            <Fields p={p} prefix={p.id} />
            <div className="mt-5 flex flex-wrap items-center gap-6">
              <label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="available" defaultChecked={p.available} className="input" />À venda</label>
              <button type="submit" className="btn-primary">Salvar</button>
              <form action={deleteProductAction} className="ml-2 inline">
                <input type="hidden" name="id" value={p.id} />
                <button type="submit" className="btn-secondary">Remover</button>
              </form>
            </div>
          </form>
        ))}
      </div>
    </>
  );
}
