import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, getStamps } from "@/lib/catalog";
import { Personalizador } from "@/components/Personalizador";
import type { Size } from "@/types";

const SIZES: Size[] = ["P", "M", "G", "GG"];

export default async function PersonalizarPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ size?: string }>;
}) {
  const { slug } = await params;
  const { size } = await searchParams;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const stamps = await getStamps();

  const initialSize =
    SIZES.find((s) => s === size && product.variants.some((v) => v.size === s && v.stock > 0)) ?? null;

  return <Personalizador product={product} stamps={stamps} initialSize={initialSize} />;
}
