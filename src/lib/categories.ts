import "server-only";
import { createClient, type Client, type InArgs } from "@libsql/client";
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

export async function deleteCategory(id: string) {
  const db = await getDb();
  await db.execute("DELETE FROM categories WHERE id = ?", [id] as InArgs);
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
