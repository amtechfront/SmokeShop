"use client";

import { useState } from "react";

export type ShippingZoneKey = "sul" | "sudeste" | "centro-oeste" | "nordeste" | "norte";

export interface ShippingZoneInfo {
  key: ShippingZoneKey;
  label: string;
  prazo: string;
  destaque: string;
  fill: string;
}

const ZONES: Record<ShippingZoneKey, ShippingZoneInfo> = {
  sul: {
    key: "sul",
    label: "Sul",
    prazo: "5 dias úteis",
    destaque: "Base estadual & frete grátis conforme regra do kit",
    fill: "var(--leaf-bright)",
  },
  sudeste: {
    key: "sudeste",
    label: "Sudeste",
    prazo: "4 a 5 dias úteis",
    destaque: "Envio rápido com rastreio",
    fill: "var(--sun)",
  },
  "centro-oeste": {
    key: "centro-oeste",
    label: "Centro-Oeste",
    prazo: "6 dias úteis",
    destaque: "Despacho em embalagem discreta",
    fill: "#e09f3e",
  },
  nordeste: {
    key: "nordeste",
    label: "Nordeste",
    prazo: "7 dias úteis",
    destaque: "Entrega para todo o litoral e interior",
    fill: "var(--fire)",
  },
  norte: {
    key: "norte",
    label: "Norte",
    prazo: "9 dias úteis",
    destaque: "Envio protegido para kits e acessórios",
    fill: "var(--leaf)",
  },
};

interface BrazilMapProps {
  selectedZone?: ShippingZoneKey;
  onSelectZone?: (zone: ShippingZoneKey) => void;
}

export function BrazilMap({ selectedZone, onSelectZone }: BrazilMapProps) {
  const [hoveredZone, setHoveredZone] = useState<ShippingZoneKey | null>(null);
  const [internalZone, setInternalZone] = useState<ShippingZoneKey>("sul");

  const activeKey = selectedZone ?? internalZone;
  const inspectedKey = hoveredZone ?? activeKey;
  const currentInfo = ZONES[inspectedKey];

  const handlePick = (key: ShippingZoneKey) => {
    setInternalZone(key);
    onSelectZone?.(key);
  };

  return (
    <div className="card p-4 sm:p-6 text-ink">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <span className="badge" style={{ background: "var(--sun)" }}>
            Mapa de Entregas
          </span>
          <h3 className="mt-2 text-2xl text-ink">Cobertura por Região</h3>
        </div>
        <span className="text-xs font-extrabold uppercase text-muted">
          Clique ou passe o mouse
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Contorno limpo e proporcional do Brasil */}
        <div className="md:col-span-7 flex justify-center">
          <svg
            viewBox="0 0 420 440"
            role="img"
            aria-label="Mapa ilustrado do Brasil com regiões de entrega"
            className="w-full max-w-[340px] h-auto select-none overflow-visible"
            style={{ filter: "drop-shadow(5px 5px 0 var(--ink))" }}
          >
            {/* Contorno externo principal do Brasil */}
            <path
              d="M118 32 L156 26 L192 44 L232 48 L268 78 L314 102 L352 128 L366 156 L346 184 L356 218 L334 252 L302 282 L274 316 L248 358 L224 398 L198 416 L184 392 L182 362 L162 342 L134 318 L114 282 L126 248 L102 222 L64 206 L34 176 L26 142 L54 114 L84 82 Z"
              fill="var(--bg)"
              stroke="var(--ink)"
              strokeWidth="4"
              strokeLinejoin="round"
            />

            {/* Norte */}
            <path
              d="M118 32 L156 26 L192 44 L232 48 L244 96 L216 146 L166 168 L112 162 L64 206 L34 176 L26 142 L54 114 L84 82 Z"
              fill={ZONES.norte.fill}
              fillOpacity={inspectedKey === "norte" ? 0.95 : 0.68}
              stroke="var(--ink)"
              strokeWidth="3"
              strokeLinejoin="round"
              className="cursor-pointer transition-opacity"
              onMouseEnter={() => setHoveredZone("norte")}
              onMouseLeave={() => setHoveredZone(null)}
              onClick={() => handlePick("norte")}
            />

            {/* Nordeste */}
            <path
              d="M232 48 L268 78 L314 102 L352 128 L366 156 L346 184 L318 192 L274 174 L244 136 L244 96 Z"
              fill={ZONES.nordeste.fill}
              fillOpacity={inspectedKey === "nordeste" ? 0.95 : 0.72}
              stroke="var(--ink)"
              strokeWidth="3"
              strokeLinejoin="round"
              className="cursor-pointer transition-opacity"
              onMouseEnter={() => setHoveredZone("nordeste")}
              onMouseLeave={() => setHoveredZone(null)}
              onClick={() => handlePick("nordeste")}
            />

            {/* Centro-Oeste */}
            <path
              d="M166 168 L216 146 L244 136 L268 174 L264 236 L226 266 L176 262 L142 232 L112 162 Z"
              fill={ZONES["centro-oeste"].fill}
              fillOpacity={inspectedKey === "centro-oeste" ? 0.95 : 0.74}
              stroke="var(--ink)"
              strokeWidth="3"
              strokeLinejoin="round"
              className="cursor-pointer transition-opacity"
              onMouseEnter={() => setHoveredZone("centro-oeste")}
              onMouseLeave={() => setHoveredZone(null)}
              onClick={() => handlePick("centro-oeste")}
            />

            {/* Sudeste */}
            <path
              d="M268 174 L318 192 L346 184 L356 218 L334 252 L296 276 L264 266 L264 236 Z"
              fill={ZONES.sudeste.fill}
              fillOpacity={inspectedKey === "sudeste" ? 0.95 : 0.8}
              stroke="var(--ink)"
              strokeWidth="3"
              strokeLinejoin="round"
              className="cursor-pointer transition-opacity"
              onMouseEnter={() => setHoveredZone("sudeste")}
              onMouseLeave={() => setHoveredZone(null)}
              onClick={() => handlePick("sudeste")}
            />

            {/* Sul */}
            <path
              d="M176 262 L226 266 L264 266 L296 276 L274 316 L248 358 L224 398 L198 416 L184 392 L182 362 L162 342 L156 296 Z"
              fill={ZONES.sul.fill}
              fillOpacity={inspectedKey === "sul" ? 0.95 : 0.85}
              stroke="var(--ink)"
              strokeWidth="3"
              strokeLinejoin="round"
              className="cursor-pointer transition-opacity"
              onMouseEnter={() => setHoveredZone("sul")}
              onMouseLeave={() => setHoveredZone(null)}
              onClick={() => handlePick("sul")}
            />
          </svg>
        </div>

        {/* Seletor e resumo da região */}
        <div className="md:col-span-5 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(ZONES) as ShippingZoneKey[]).map((key) => {
              const z = ZONES[key];
              const pressed = inspectedKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => handlePick(key)}
                  className="size-btn !min-h-9 !px-3 !py-1 text-xs"
                >
                  {z.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-[14px] border-[3px] border-ink bg-bg p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-xl text-ink">
                {currentInfo.label}
              </span>
              <span className="badge badge-pago text-xs">
                {currentInfo.prazo}
              </span>
            </div>
            <p className="text-sm font-medium text-ink">
              {currentInfo.destaque}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BrazilMap;
