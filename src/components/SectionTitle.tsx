import type { ReactNode } from "react";

interface SectionTitleProps {
  /** Texto pequeno em cima do título, ex.: "Destaques" */
  kicker?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2";
}

/** Cabeçalho de seção no estilo cartaz: kicker, título com marca-texto e subtítulo. */
export function SectionTitle({ kicker, title, subtitle, align = "left", as: Tag = "h2" }: SectionTitleProps) {
  const center = align === "center";
  return (
    <div className={center ? "text-center" : ""}>
      {kicker && <p className="kicker mb-3">{kicker}</p>}
      <Tag className="text-3xl sm:text-4xl lg:text-5xl">
        <span className="sec-title">{title}</span>
      </Tag>
      {subtitle && (
        <p className={`mt-4 text-lg font-medium text-muted ${center ? "mx-auto max-w-2xl" : "max-w-2xl"}`}>{subtitle}</p>
      )}
    </div>
  );
}

export default SectionTitle;
