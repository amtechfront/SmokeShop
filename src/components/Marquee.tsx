/** Letreiro que corre na horizontal. A lista é repetida para o laço ficar contínuo. */
export function Marquee({
  ageGateEnabled = true,
  marqueeItems = [
    "Sedas",
    "Filtros",
    "Isqueiros",
    "Acessórios",
    "Pedido pelo WhatsApp",
    "Entrega combinada com você",
    "Só para maiores de 18 anos",
  ],
}: {
  ageGateEnabled?: boolean;
  marqueeItems?: string[];
}) {
  const items = ageGateEnabled ? marqueeItems : marqueeItems.filter((t) => t !== "Só para maiores de 18 anos");

  const linha = (hidden: boolean) => (
    <div className="marquee-item" aria-hidden={hidden || undefined}>
      {items.map((t) => (
        <span key={t} className="inline-flex items-center gap-[1.2rem]">
          {t}
          <span aria-hidden="true" className="text-paper">★</span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="marquee" role="region" aria-label="Destaques da loja">
      <div className="marquee-track">
        {linha(false)}
        {linha(true)}
        {linha(true)}
        {linha(true)}
      </div>
    </div>
  );
}

export default Marquee;
