import { createStampAction, saveStampAction } from "@/app/admin/actions";
import { GLYPH_KEYS, StampGlyph } from "@/components/StampGlyph";
import { getStamps } from "@/lib/catalog";

const label = (key: string) => key.replace(/-/g, " ");

function GlyphSelect({ id, value }: { id: string; value?: string }) {
  return (
    <select id={id} name="glyph" defaultValue={value} className="input mt-1">
      {GLYPH_KEYS.map((k) => (
        <option key={k} value={k}>{label(k)}</option>
      ))}
    </select>
  );
}

export default async function EstampasPage({ searchParams }: { searchParams: Promise<{ salvo?: string; erro?: string }> }) {
  const { salvo, erro } = await searchParams;
  const stamps = await getStamps(true);

  return (
    <>
      <h1 className="text-2xl font-extrabold">Estampas</h1>
      <p className="mt-2 text-xl text-muted">Nome, desenho, cores e se aparece na loja. Estampa desativada some do personalizador.</p>
      {erro && <p role="alert" className="alert mt-6">Confira os campos: o nome é obrigatório e as cores precisam ser válidas.</p>}

      <form action={createStampAction} className="hud mt-6 p-5">
        <h2 className="text-base font-bold">Nova estampa</h2>
        {salvo && stamps.some((s) => s.id === salvo) && <p role="status" className="alert alert-ok mt-3">Salvo.</p>}
        <div className="mt-4 grid items-end gap-4 sm:grid-cols-[1fr_12rem_auto_auto]">
          <div><label htmlFor="nova-nome" className="text-muted">Nome</label><input id="nova-nome" name="name" maxLength={40} required className="input mt-1" /></div>
          <div><label htmlFor="nova-glyph" className="text-muted">Desenho</label><GlyphSelect id="nova-glyph" /></div>
          <div><label htmlFor="nova-ink" className="text-muted">Cor (escura)</label><input id="nova-ink" name="ink" type="color" defaultValue="#4df3ff" className="input mt-1" /></div>
          <div><label htmlFor="nova-ink-light" className="text-muted">Cor (clara)</label><input id="nova-ink-light" name="inkLight" type="color" defaultValue="#0891b2" className="input mt-1" /></div>
        </div>
        <button type="submit" className="neon-btn mt-5">Adicionar estampa</button>
      </form>

      <div className="mt-6 space-y-4">
        {stamps.map((s) => (
          <form key={s.id} action={saveStampAction} className="hud p-5">
            <input type="hidden" name="id" value={s.id} />
            <div className="grid items-end gap-4 sm:grid-cols-[4rem_1fr_12rem_auto_auto_auto]">
              <svg viewBox="0 0 100 100" className="h-14 w-14" style={{ color: s.ink }} aria-hidden="true"><StampGlyph id={s.glyph} /></svg>
              <div><label htmlFor={`nome-${s.id}`} className="text-muted">Nome</label><input id={`nome-${s.id}`} name="name" defaultValue={s.name} maxLength={40} required className="input mt-1" /></div>
              <div><label htmlFor={`glyph-${s.id}`} className="text-muted">Desenho</label><GlyphSelect id={`glyph-${s.id}`} value={s.glyph} /></div>
              <div><label htmlFor={`ink-${s.id}`} className="text-muted">Escura</label><input id={`ink-${s.id}`} name="ink" type="color" defaultValue={s.ink} className="input mt-1" /></div>
              <div><label htmlFor={`il-${s.id}`} className="text-muted">Clara</label><input id={`il-${s.id}`} name="inkLight" type="color" defaultValue={s.inkLight} className="input mt-1" /></div>
              <label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="active" defaultChecked={s.active} className="input" />Ativa</label>
            </div>
            <div className="mt-4 flex items-center gap-4">
              <button type="submit" className="ghost-btn">Salvar</button>
              {salvo === s.id && <span role="status" className="text-folha-700">Salvo.</span>}
            </div>
          </form>
        ))}
      </div>
    </>
  );
}
