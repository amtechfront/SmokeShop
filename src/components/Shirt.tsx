import type { ReactNode } from "react";
import type { ArtKey } from "@/types";

const TEE = "M72 12L22 42L40 82L58 72L58 206H142V72L160 82L178 42L128 12Q100 30 72 12Z";

interface ShirtProps {
  art: ArtKey | null;
  base: string;
  ink: string;
  outline?: string;
  view?: "front" | "back";
  scale?: number;
  className?: string;
}

export function Shirt({ art, base, ink, outline, view = "front", scale = 0.62, className }: ShirtProps) {
  const edge = outline ?? ink;
  const collar = view === "back" ? "M76 13Q100 20 124 13" : "M76 13Q100 38 124 13";
  return (
    <svg
      viewBox="0 0 200 220"
      role="img"
      aria-label="Produto com estampa"
      className={className}
      style={{ filter: `drop-shadow(0 0 14px ${edge}66)` }}
    >
      <path d={TEE} fill={base} stroke={edge} strokeOpacity=".55" strokeWidth="1.5" strokeLinejoin="round" />
      <path d={collar} fill="none" stroke="#000" strokeOpacity=".5" strokeWidth="5" />
      {art && (
        <g
          transform={`translate(100 ${view === "back" ? 122 : 130}) scale(${scale}) translate(-100 -118)`}
          fill="none"
          stroke={ink}
          strokeWidth={1.9 / scale}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: `drop-shadow(0 0 3px ${ink})` }}
        >
          {/* Arte renderizada pelo StampGlyph quando disponível */}
        </g>
      )}
    </svg>
  );
}
