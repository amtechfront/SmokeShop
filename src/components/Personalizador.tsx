"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { ProductPreview } from "@/components/ProductPreview";
import { StampGlyph } from "@/components/StampGlyph";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { MAX_QTY_PER_LINE, POSITIONS, SHIRT_COLORS } from "@/data/customize";
import { formatBRL } from "@/lib/format";
import type { Product, ShirtColor, Size, Stamp, StampPosition } from "@/types";

function Step({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="flex items-baseline gap-3 text-base font-bold">
        <span className="font-display text-folha-700" aria-hidden="true">{n}</span>
        {title}
      </legend>
      {hint && <p className="mt-1 text-muted">{hint}</p>}
      <div className="mt-3">{children}</div>
    </fieldset>
  );
}

export function Personalizador({ product, stamps, initialSize }: { product: Product; stamps: Stamp[]; initialSize: Size | null }) {
  const { addItem } = useCart();
  const sizeRef = useRef<HTMLDivElement>(null);

  const [size, setSize] = useState<Size | null>(initialSize);
  const [shirtColor, setShirtColor] = useState<ShirtColor>("preta");
  const [stampId, setStampId] = useState<string>(
    stamps.some((s) => s.id === product.slug) ? product.slug : stamps[0].id
  );
  const [position, setPosition] = useState<StampPosition>("frente");
  const [view, setView] = useState<"front" | "back">("front");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  const stamp = stamps.find((s) => s.id === stampId);
  const variant = product.variants.find((v) => v.size === size);
  const maxQty = variant ? Math.min(variant.stock, MAX_QTY_PER_LINE) : MAX_QTY_PER_LINE;
  const total = product.price * qty;
  const colorLabel = SHIRT_COLORS[shirtColor].label;

  const change = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setAdded(false);
  };

  const pickSize = (s: Size) => {
    setSize(s);
    setError(null);
    setAdded(false);
    const v = product.variants.find((x) => x.size === s);
    if (v) setQty((q) => Math.min(q, Math.min(v.stock, MAX_QTY_PER_LINE)));
  };

  const pickPosition = (p: StampPosition) => {
    setPosition(p);
    setView(p === "costas" ? "back" : "front");
    setAdded(false);
  };

  const handleAdd = () => {
    if (!variant || !stamp) {
      setError("Escolha um tamanho para continuar.");
      sizeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      sizeRef.current?.focus();
      return;
    }
    addItem(
      product,
      variant,
      { stampId: stamp.id, stampName: stamp.name, stampImage: stamp.image, shirtColor, position },
      qty
    );
    setError(null);
    setAdded(true);
  };

  const summary = `${product.name}, estampa ${stamp?.name ?? "-"}, ${colorLabel.toLowerCase()}, ${POSITIONS[position].toLowerCase()}, tamanho ${size ?? "(a escolher)"}, ${qty} unidade(s)`;
  const whatsappMessage = `Olá! Quero um produto personalizado:\n${summary}\nTotal: ${formatBRL(total)}`;

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 pb-32 sm:px-6 md:py-12 lg:pb-12">
      <nav aria-label="Você está em" className="mb-6 text-muted">
        <Link href="/" className="hover:text-folha-700">Início</Link>
        <span aria-hidden="true"> / </span>
        <Link href={`/produto/${product.slug}`} className="hover:text-folha-700">{product.name}</Link>
        <span aria-hidden="true"> / </span>
        <span className="text-text">Personalizar</span>
      </nav>

      <h1 className="text-3xl font-extrabold sm:text-4xl">Monte o seu produto</h1>
      <p className="mt-2 text-xl text-muted">
        {product.name} · <strong className="text-text">{formatBRL(product.price)}</strong> a unidade, com a estampa que você escolher.
      </p>

      <div className="mt-6 flex flex-col gap-6 lg:mt-8 lg:grid lg:grid-cols-[1fr_1.1fr] lg:gap-10">
        <div className="sticky top-16 z-30 -mx-5 bg-terra-surface/95 px-5 pb-3 pt-2 sm:-mx-6 sm:px-6 lg:top-24 lg:z-auto lg:mx-0 lg:self-start lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
          <div className="hud grid place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(62,39,35,0.12),transparent_70%)] p-2 lg:p-6">
            <ProductPreview product={product} className="h-[22vh] w-auto lg:h-auto lg:w-[78%] lg:max-w-sm" />
          </div>
          <div className="mt-3 flex items-center justify-between gap-3 lg:mt-4 lg:flex-wrap">
            <p className="min-w-0 truncate text-lg text-muted" aria-live="polite">
              {stamp?.name} · {colorLabel} · {view === "back" ? "costas" : "frente"}
            </p>
            <button type="button" className="ghost-btn !min-h-11 flex-none !whitespace-nowrap !px-4" onClick={() => setView(view === "front" ? "back" : "front")}>
              Ver {view === "front" ? "costas" : "frente"}
            </button>
          </div>
        </div>

        <div className="space-y-8">
          <Step n={1} title="Tamanho">
            <div ref={sizeRef} tabIndex={-1} role="group" aria-label="Escolha o tamanho" aria-describedby={error ? "erro-tamanho" : undefined} className="flex flex-wrap gap-3 rounded outline-none">
              {product.variants.map((v) => (
                <button key={v.id} type="button" className="size-btn" aria-pressed={v.size === size} disabled={v.stock === 0} onClick={() => pickSize(v.size)}>
                  {v.size}
                  {v.stock === 0 && <span className="sr-only"> (esgotado)</span>}
                </button>
              ))}
            </div>
            {variant && variant.stock <= 3 && <p className="mt-3 text-folha-700">Restam só {variant.stock} unidades neste tamanho.</p>}
            {error && <p id="erro-tamanho" role="alert" className="alert mt-3">{error}</p>}
          </Step>

          <Step n={2} title="Cor">
            <div className="flex flex-wrap gap-4">
              {(Object.keys(SHIRT_COLORS) as ShirtColor[]).map((key) => (
                <button key={key} type="button" className="swatch" style={{ backgroundColor: SHIRT_COLORS[key].hex }} aria-label={SHIRT_COLORS[key].label} title={SHIRT_COLORS[key].label} aria-pressed={key === shirtColor} onClick={() => change(setShirtColor)(key)} />
              ))}
            </div>
          </Step>

          <Step n={3} title="Estampa" hint="Toque em uma estampa para ver no produto.">
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {stamps.map((s) => (
                <button key={s.id} type="button" className="tile" aria-pressed={s.id === stampId} onClick={() => change(setStampId)(s.id)}>
                  <svg viewBox="0 0 100 100" className="w-12" aria-hidden="true" style={{ color: s.ink }}>
                    <StampGlyph id={s.glyph} />
                  </svg>
                  {s.name}
                </button>
              ))}
            </div>
          </Step>

          <Step n={4} title="Posição da estampa">
            <div className="flex gap-3">
              {(Object.keys(POSITIONS) as StampPosition[]).map((p) => (
                <button key={p} type="button" className="size-btn !px-6" aria-pressed={p === position} onClick={() => pickPosition(p)}>
                  {POSITIONS[p]}
                </button>
              ))}
            </div>
          </Step>

          <Step n={5} title="Quantidade">
            <div className="stepper">
              <button type="button" aria-label="Diminuir quantidade" disabled={qty <= 1} onClick={() => change(setQty)(Math.max(1, qty - 1))}>−</button>
              <output aria-live="polite">{qty}</output>
              <button type="button" aria-label="Aumentar quantidade" disabled={qty >= maxQty} onClick={() => change(setQty)(Math.min(maxQty, qty + 1))}>+</button>
            </div>
          </Step>

          <section aria-labelledby="resumo" className="hud p-6">
            <h2 id="resumo" className="text-base font-bold">Seu pedido</h2>
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
              <dt className="text-muted">Produto</dt><dd>{product.name}</dd>
              <dt className="text-muted">Tamanho</dt><dd>{size ?? "Falta escolher"}</dd>
              <dt className="text-muted">Cor</dt><dd>{colorLabel}</dd>
              <dt className="text-muted">Estampa</dt><dd>{stamp?.name}, {POSITIONS[position].toLowerCase()}</dd>
              <dt className="text-muted">Quantidade</dt><dd>{qty}</dd>
            </dl>
            <p className="mt-5 flex items-baseline justify-between border-t border-terra pt-4">
              <span className="text-muted">Total</span>
              <span className="text-3xl font-bold text-terra-800">{formatBRL(total)}</span>
            </p>
            <div className="mt-5 hidden flex-wrap gap-3 lg:flex">
              <button type="button" className="neon-btn" onClick={handleAdd}>Colocar na sacola</button>
              <WhatsAppButton message={whatsappMessage} label="Falar pelo WhatsApp" />
            </div>
            <div className="mt-4 lg:hidden">
              <WhatsAppButton message={whatsappMessage} label="Falar pelo WhatsApp" className="w-full" />
            </div>
            {added && (
              <p role="status" className="alert alert-ok mt-4 flex flex-wrap items-center justify-between gap-3">
                <span>✓ Colocado na sacola.</span>
                <span className="flex gap-4 font-semibold">
                  <Link href="/carrinho" className="underline underline-offset-4">Ver sacola</Link>
                  <Link href="/#disponiveis" className="underline underline-offset-4">Continuar vendo</Link>
                </span>
              </p>
            )}
          </section>
        </div>
      </div>

      <div className="sticky-bar">
        <div>
          <p className="text-sm text-muted">Total</p>
          <p className="text-2xl font-bold">{formatBRL(total)}</p>
        </div>
        <button type="button" className="neon-btn" onClick={handleAdd}>Colocar na sacola</button>
      </div>
    </div>
  );
}
