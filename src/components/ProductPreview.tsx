import type { Product } from "@/types";

export function ProductPreview({ product, className }: { product: Product; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 200"
      className={className}
      fill="none"
      stroke={product.ink}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="10" y="40" width="28" height="120" rx="4" fill={product.shirt} stroke={product.shirt} strokeWidth={2}/>
      <rect x="14" y="44" width="20" height="112" fill="#ffffff" opacity={0.9}/>
      <path d="M24 100 L176 100" stroke="#9ca3af" strokeWidth={1}/>
    </svg>
  );
}
