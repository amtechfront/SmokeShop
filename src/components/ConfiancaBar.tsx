"use client";

interface ConfiancaBarProps {
  className?: string;
}

const TRUST = [
  { label: "Pedido pelo WhatsApp", icon: "💬", bg: "bg-leaf/10" },
  { label: "Entrega combinada com você", icon: "🚚", bg: "bg-sun/10" },
  { label: "Só para maiores de 18 anos", icon: "🔞", bg: "bg-fire/10" },
];

export function ConfiancaBar({ className }: ConfiancaBarProps) {
  return (
    <section className={`mx-auto max-w-6xl px-5 sm:px-6 spiral-leaf border-b-[3px] border-ink ${className}`}>
      <ul className="grid gap-6 md:gap-8 grid-cols-1 md:grid-cols-3 text-center items-center">
        {TRUST.map((t) => (
          <li key={t.label} className={`card p-3 ${t.bg} border-ink/30`}>
            <span className="text-2xl mb-2 block" aria-hidden="true">
              {t.icon}
            </span>
            <p className="text-sm font-bold text-ink uppercase tracking-wide leading-tight">
              {t.label}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default ConfiancaBar;
