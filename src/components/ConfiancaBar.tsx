"use client";

const TRUST_ALL = [
  { label: "Pedido pelo WhatsApp", icon: "💬" },
  { label: "Entrega combinada com você", icon: "🚚" },
  { label: "Só para maiores de 18 anos", icon: "🔞" },
];

export function ConfiancaBar({
  ageGateEnabled = true,
  trustItems = [
    { label: "Pedido pelo WhatsApp", icon: "💬" },
    { label: "Entrega combinada com você", icon: "🚚" },
    { label: "Só para maiores de 18 anos", icon: "🔞" },
  ],
  className = "",
}: {
  ageGateEnabled?: boolean;
  trustItems?: Array<{ label: string; icon: string }>;
  className?: string;
}) {
  const TRUST = ageGateEnabled ? trustItems : trustItems.filter((t) => t.label !== "Só para maiores de 18 anos");

  return (
    <section className={`mx-auto max-w-6xl px-5 py-10 sm:px-6 border-t-[3px] border-ink bg-paper/5 ${className}`}>
      <ul className="grid gap-4 sm:grid-cols-3 text-center items-center">
        {TRUST.map((t) => (
          <li key={t.label} className="flex flex-col items-center gap-2">
            <span className="text-3xl" aria-hidden="true">{t.icon}</span>
            <span className="text-sm font-bold text-ink uppercase tracking-wide">{t.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default ConfiancaBar;
