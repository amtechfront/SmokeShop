import type { ReactNode } from "react";
import type { ArtKey } from "@/types";

const INK = "#17110b";
const CREAM = "#fff8e6";

function glyphs(color: string): Record<ArtKey, ReactNode> {
  return {
    seda: (
      <>
        <path d="M32 40V20H68V40Z" fill={CREAM} />
        <path d="M40 28H60" fill="none" />
        <rect x="20" y="38" width="60" height="44" rx="6" fill={color} />
        <rect x="20" y="54" width="60" height="14" fill={CREAM} />
        <circle cx="34" cy="61" r="2.5" fill={INK} />
        <circle cx="46" cy="61" r="2.5" fill={INK} />
      </>
    ),
    filtro: (
      <>
        <rect x="20" y="30" width="60" height="46" rx="7" fill={color} />
        <rect x="20" y="30" width="60" height="13" rx="6" fill={CREAM} />
        {[36, 50, 64].map((x) => (
          <circle key={x} cx={x} cy={60} r={5.5} fill={CREAM} />
        ))}
      </>
    ),
    isqueiro: (
      <>
        <path d="M50 24C42 17 46 10 50 5C54 10 58 17 50 24Z" fill="#f2b705" />
        <rect x="40" y="26" width="20" height="12" rx="2" fill={CREAM} />
        <rect x="34" y="38" width="32" height="48" rx="6" fill={color} />
        <path d="M34 52H66" fill="none" />
      </>
    ),
    bandeja: (
      <>
        <path d="M12 36H88L79 68H21Z" fill={color} />
        <path d="M21 68V78H79V68" fill={CREAM} />
        <path d="M28 50H72" fill="none" />
      </>
    ),
    grinder: (
      <>
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M50 14V21" fill="none" transform={`rotate(${i * 30} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="30" fill={color} />
        <circle cx="50" cy="50" r="19" fill={CREAM} />
        <path d="M50 31V69M31 50H69" fill="none" />
      </>
    ),
    piteira: (
      <>
        <rect x="10" y="43" width="80" height="14" rx="7" fill={color} transform="rotate(-18 50 50)" />
        <rect x="54" y="36" width="9" height="24" rx="3" fill={CREAM} transform="rotate(-18 58 48)" />
        <circle cx="24" cy="62" r="3.5" fill={INK} />
      </>
    ),
    estojo: (
      <>
        <rect x="18" y="32" width="64" height="46" rx="8" fill={color} />
        <rect x="18" y="32" width="64" height="16" rx="8" fill={CREAM} />
        <rect x="43" y="42" width="14" height="14" rx="3" fill="#f2b705" />
      </>
    ),
    tesoura: (
      <>
        <path d="M30 30Q50 10 70 30L80 40Q90 50 90 65Q90 80 80 85L45 85Q30 85 20 65Q10 45 20 35Z" fill={color} />
        <path d="M50 45L60 55" fill="none" />
        <circle cx="30" cy="75" r="3" fill={INK} />
        <circle cx="70" cy="75" r="3" fill={INK} />
      </>
    ),
    slick: (
      <>
        <circle cx="50" cy="50" r="22" fill={color} />
        <circle cx="50" cy="50" r="18" fill={CREAM} stroke={INK} strokeWidth="2" />
        <path d="M34 50Q50 32 66 50Q50 68 34 50Z" fill={CREAM} />
        <circle cx="50" cy="50" r="2" fill={INK} />
      </>
    ),
    cuia: (
      <>
        <path d="M30 40Q50 20 70 40Q90 60 90 80Q90 95 70 95L30 95Q10 95 10 80Q10 60 30 40Z" fill={color} />
        <path d="M30 45Q50 30 70 45Q50 55 30 45Z" fill={CREAM} />
        <rect x="42" y="62" width="16" height="22" rx="4" fill={color} />
      </>
    ),
  };
}

/** Desenho de produto em estilo adesivo: cor chapada e contorno preto grosso. */
export function ProductArt({ art, ink, className, label }: { art: ArtKey; ink: string; className?: string; label?: string }) {
  const glyphMap = glyphs(ink);
  const glyph = glyphMap[art] ?? glyphMap["seda"];

  return (
    <svg
      viewBox="0 0 100 100"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
    >
      <g stroke={INK} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        {glyph}
      </g>
    </svg>
  );
}

export default ProductArt;
