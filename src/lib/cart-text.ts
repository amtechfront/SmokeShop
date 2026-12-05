import type { CartItem } from "@/types";

export function describeItem(item: { size: string }): string {
  return `Tamanho ${item.size}`;
}
