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
    <section className={`mx-auto max-w-6xl border-t-[3px] border-ink bg-paper/5 ${className || "px-5 py-10 sm:px-6"}`}>
      <ul className="grid grid-cols-2 items-center gap-3 text-center sm:grid-cols-3 sm:gap-4">
        {TRUST.map((t) => (
          <li key={t.label} className={`flex-col items-center gap-1.5 sm:gap-2 ${t.label.includes("18 anos") ? "hidden sm:flex" : "flex"}`}>
            <span className="text-2xl sm:text-3xl" aria-hidden="true">{t.icon}</span>
            <span className="text-xs font-bold text-ink uppercase tracking-wide sm:text-sm">{t.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default ConfiancaBar;
