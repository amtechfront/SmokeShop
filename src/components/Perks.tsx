export function Perks() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6 border-t border-terra/30 wrap">
      <h2 className="text-3xl font-extrabold text-center mb-10">Por que a Tabacaria Roots?</h2>
      <div className="grid gap-8 sm:grid-cols-3 text-center">
        <div className="hud p-8">
          <span className="block mb-3 text-folha-700 font-semibold">⊹</span>
          <h3 className="text-base font-bold mb-2">Feito para durar</h3>
          <p className="text-sm text-ink-muted leading-relaxed">
            Produtos resistentes, materiais naturais e acabamento cuidado.
          </p>
        </div>
        <div className="hud p-8">
          <span className="block mb-3 text-folha-700 font-semibold">⊹</span>
          <h3 className="text-base font-bold mb-2">Estoque real</h3>
          <p className="text-sm text-ink-muted leading-relaxed">
            Quantidade disponível atualizada em tempo real. Sem surpresa na hora de fechar o pedido.
          </p>
        </div>
        <div className="hud p-8">
          <span className="block mb-3 text-folha-700 font-semibold">⊹</span>
          <h3 className="text-base font-bold mb-2">Pagamento seguro</h3>
          <p className="text-sm text-ink-muted leading-relaxed">
            Pague com Pix ou cartão pelo Mercado Pago, sem guardar dados do seu cartão.
          </p>
        </div>
      </div>
    </section>
  );
}
