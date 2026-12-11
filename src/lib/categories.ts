import "server-only";
import { type InArgs } from "@libsql/client";
import { getDb } from "@/lib/db";
import type { Category } from "@/types";

export async function getCategories(): Promise<Category[]> {
  const db = await getDb();
  const res = await db.execute("SELECT id, name, slug, parent_id, position FROM categories ORDER BY position, name", [] as InArgs);
  return (res.rows as unknown[]).map((r) => {
    const x = r as unknown as Record<string, unknown>;
    return {
      id: String(x.id),
      name: String(x.name),
      slug: String(x.slug),
      parentId: x.parent_id ? String(x.parent_id) : undefined,
      position: Number(x.position),
    };
  });
}

export async function getCategoryTree(): Promise<Category[]> {
  const all = await getCategories();
  const byId = new Map(all.map((c) => [c.id, c]));
  const roots: Category[] = [];
  for (const c of all) {
    if (!c.parentId || !byId.has(c.parentId)) {
      roots.push(c);
    } else {
      const parent = byId.get(c.parentId)!;
      if (!("children" in parent)) (parent as Category & { children?: Category[] }).children = [];
      (parent as Category & { children: Category[] }).children.push(c);
    }
  }
  return roots;
}

export async function createCategory(data: { name: string; slug: string; parentId?: string; position?: number }) {
  const db = await getDb();
  const id = `cat_${data.slug}`;
  await db.execute(`INSERT INTO categories (id, name, slug, parent_id, position) VALUES (?, ?, ?, ?, ?)`, [id, data.name, data.slug, data.parentId ?? null, data.position ?? 0] as InArgs);
  return { id };
}

export async function updateCategory(id: string, data: { name?: string; slug?: string; parentId?: string; position?: number }) {
  const db = await getDb();
  const sets: string[] = [];
  const args: unknown[] = [];
  if (data.name !== undefined) { sets.push("name = ?"); args.push(data.name); }
  if (data.slug !== undefined) { sets.push("slug = ?"); args.push(data.slug); }
  if (data.parentId !== undefined) { sets.push("parent_id = ?"); args.push(data.parentId); }
  if (data.position !== undefined) { sets.push("position = ?"); args.push(data.position); }
  if (sets.length === 0) return;
  args.push(id);
  await db.execute(`UPDATE categories SET ${sets.join(", ")} WHERE id = ?`, args as InArgs);
}

export async function deleteCategory(id: string): Promise<{ ok: boolean; error?: string }> {
  const db = await getDb();

  // Bloqueia se houver subcategorias vinculadas
  const subcats = await db.execute(
    "SELECT COUNT(*) as n FROM categories WHERE parent_id = ?",
    [id] as InArgs,
  );
  const subRow = (subcats.rows as unknown[])[0] as unknown as Record<string, unknown>;
  const nSub = Number(subRow.n ?? 0);
  if (nSub > 0) {
    return { ok: false, error: "Não é possível excluir: esta categoria tem subcategorias vinculadas. Remova ou mova as subcategorias primeiro." };
  }

  // Bloqueia se houver produtos vinculados
  const prods = await db.execute(
    "SELECT COUNT(*) as n FROM products WHERE category_id = ?",
    [id] as InArgs,
  );
  const prodRow = (prods.rows as unknown[])[0] as unknown as Record<string, unknown>;
  const nProd = Number(prodRow.n ?? 0);
  if (nProd > 0) {
    return { ok: false, error: `Não é possível excluir: existem ${nProd} produto(s) vinculado(s) a esta categoria. Mova ou remova os produtos primeiro.` };
  }

  await db.execute("DELETE FROM categories WHERE id = ?", [id] as InArgs);
  return { ok: true };
}

export async function reorderCategories(order: Array<{ id: string; position: number }>) {
  const db = await getDb();
  const tx = await db.transaction("write");
  try {
    for (const { id, position } of order) {
      await tx.execute({ sql: "UPDATE categories SET position = ? WHERE id = ?", args: [position, id] as InArgs });
    }
    await tx.commit();
  } catch (err) {
    await tx.rollback();
    throw err;
  } finally {
    tx.close();
  }
}
