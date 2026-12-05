import type { ReactNode } from "react";

const TAU = Math.PI * 2;

function spiral(turns: number, rMax: number, offset = 0, steps = 70): string {
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = offset + t * turns * TAU;
    d += `${i ? "L" : "M"}${(50 + t * rMax * Math.cos(a)).toFixed(1)} ${(50 + t * rMax * Math.sin(a)).toFixed(1)} `;
  }
  return d;
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

const GLYPHS: Record<string, ReactNode> = {
  "seda-king-slim": (
    <>
      <rect x="20" y="30" rx="4" width="12" height="40" />
      <path d="M20 50 L80 50" stroke="currentColor" strokeWidth="1" opacity="0.3" />
      <text x="50" y="90" font-family="monospace" font-size="8" fill="currentColor" text-anchor="middle">seda slim</text>
    </>
  ),
  "seda-king-regular": (
    <>
      <rect x="22" y="28" rx="4" width="10" height="44" />
      <path d="M22 50 L78 50" stroke="currentColor" strokeWidth="1" opacity="0.3" />
      <text x="50" y="90" font-family="monospace" font-size="8" fill="currentColor" text-anchor="middle">seda regular</text>
    </>
  ),
  "piteira-vidro": (
    <>
      <path d="M50 20 L50 40" stroke="currentColor" strokeWidth="2" />
      <ellipse cx="50" cy="40" rx="10" ry="12" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M40 60 L50 70 L60 60" stroke="currentColor" strokeWidth="2" />
      <path d="M50 70 L50 90" stroke="currentColor" strokeWidth="2" />
      <ellipse cx="50" cy="90" rx="8" ry="6" fill="none" stroke="currentColor" strokeWidth="2" />
    </>
  ),
  "piteira-madeira": (
    <>
      <path d="M50 20 L50 38" stroke="currentColor" strokeWidth="2" />
      <ellipse cx="50" cy="38" rx="9" ry="11" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M41 58 L50 68 L59 58" stroke="currentColor" strokeWidth="2" />
      <path d="M50 68 L50 88" stroke="currentColor" strokeWidth="2" />
      <ellipse cx="50" cy="88" rx="7" ry="5" fill="none" stroke="currentColor" strokeWidth="2" />
    </>
  ),
  "dichavador-metal": (
    <>
      <circle cx="50" cy="50" r="22" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="50" cy="50" r="16" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M34 50 L66 50 M50 24 L50 76" stroke="currentColor" strokeWidth="1" />
      <circle cx="50" cy="50" r="4" fill="currentColor" />
      <rect x="42" y="74" width="16" height="6" rx="3" fill="currentColor" />
    </>
  ),
  "dichavador-acrilico": (
    <>
      <circle cx="50" cy="48" r="20" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="50" cy="48" r="14" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M30 48 L70 48 M50 22 L50 74" stroke="currentColor" strokeWidth="1" />
      <circle cx="50" cy="48" r="3" fill="currentColor" />
      <rect x="42" y="76" width="16" height="5" rx="2" fill="currentColor" />
    </>
  ),
  "isqueiro-clipper": (
    <>
      <rect x="40" y="24" width="20" height="40" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x="44" y="28" width="12" height="6" rx="2" fill="none" stroke="currentColor" strokeWidth="1" />
      <rect x="46" y="36" width="8" height="3" rx="1" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M40 66 L60 66" stroke="currentColor" strokeWidth="1" />
    </>
  ),
  "cinzeiro-vidro": (
    <>
      <ellipse cx="50" cy="46" rx="22" ry="12" fill="none" stroke="currentColor" strokeWidth="2" />
      <ellipse cx="50" cy="46" rx="18" ry="9" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M50 58 L50 78" stroke="currentColor" strokeWidth="2" />
      <ellipse cx="50" cy="78" rx="16" ry="8" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M45 46 Q50 40 55 46" stroke="currentColor" strokeWidth="2" />
    </>
  ),
  "cachimpo-vidro": (
    <>
      <ellipse cx="40" cy="40" rx="8" ry="6" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M48 40 L64 40" stroke="currentColor" strokeWidth="2" />
      <ellipse cx="70" cy="40" rx="5" ry="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M40 52 L40 74" stroke="currentColor" strokeWidth="2" />
      <ellipse cx="40" cy="74" rx="5" ry="3" fill="none" stroke="currentColor" strokeWidth="2" />
    </>
  ),
  "moedor-eletrico": (
    <>
      <rect x="40" y="24" width="20" height="32" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x="44" y="28" width="12" height="6" rx="2" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="50" cy="78" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M50 56 L50 68" stroke="currentColor" strokeWidth="2" />
      <path d="M44 68 L56 68" stroke="currentColor" strokeWidth="1" />
    </>
  ),
};

export const GLYPH_KEYS = Object.keys(GLYPHS);

export function StampGlyph({ id }: { id: string }) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {GLYPHS[id] ?? null}
    </g>
  );
}
