"use client";

import { useCallback, useId, useState } from "react";
import { BRAZIL_REGIONS } from "./brazil-map-data";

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
    prazo: "5 dias uteis",
    destaque: "Base estadual & frete gratis conforme regra do kit",
    fill: "var(--leaf-bright)",
  },
  sudeste: {
    key: "sudeste",
    label: "Sudeste",
    prazo: "4 a 5 dias uteis",
    destaque: "Envio rapido com rastreio",
    fill: "var(--sun)",
  },
  "centro-oeste": {
    key: "centro-oeste",
    label: "Centro-Oeste",
    prazo: "6 dias uteis",
    destaque: "Despacho em embalagem discreta",
    fill: "#e09f3e",
  },
  nordeste: {
    key: "nordeste",
    label: "Nordeste",
    prazo: "7 dias uteis",
    destaque: "Entrega para todo o litoral e interior",
    fill: "var(--fire)",
  },
  norte: {
    key: "norte",
    label: "Norte",
    prazo: "9 dias uteis",
    destaque: "Envio protegido para kits e acessorios",
    fill: "var(--leaf)",
  },
};

const REGION_ORDER: ShippingZoneKey[] = ["sul", "sudeste", "centro-oeste", "nordeste", "norte"];

interface BrazilMapProps {
  selectedZone?: ShippingZoneKey;
  onSelectZone?: (zone: ShippingZoneKey) => void;
}

export function BrazilMap({ selectedZone, onSelectZone }: BrazilMapProps) {
  const mapId = useId().replace(/:/g, "");
  const [hoveredZone, setHoveredZone] = useState<ShippingZoneKey | null>(null);
  const [internalZone, setInternalZone] = useState<ShippingZoneKey>("sul");
  const [focusedZone, setFocusedZone] = useState<ShippingZoneKey | null>(null);

  const activeKey = selectedZone ?? internalZone;
  const inspectedKey = hoveredZone ?? activeKey;
  const focusedOrHovered = focusedZone ?? hoveredZone;
  const currentInfo = ZONES[inspectedKey];
  const isFocused = (zone: ShippingZoneKey) => focusedOrHovered === zone;

  const handlePick = (key: ShippingZoneKey) => {
    setInternalZone(key);
    setFocusedZone(key);
    onSelectZone?.(key);
  };

  const handleKeyDown = (zone: ShippingZoneKey) => (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handlePick(zone);
    }
  };

  const allPaths = REGION_ORDER.flatMap((region) =>
    BRAZIL_REGIONS[region].map((s) => ({ region, state: s }))
  );

  return (
    <div className="card p-4 sm:p-6 text-ink" style={{ perspective: "900px" }}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <span className="badge" style={{ background: "var(--sun)" }}>
            Mapa de Entregas
          </span>
          <h3 className="mt-2 text-2xl text-ink">Cobertura por Regiao</h3>
        </div>
        <span className="text-xs font-extrabold uppercase text-muted">
          Clique ou passe o mouse
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-7 flex justify-center">
          <div
            className="w-full max-w-[400px] h-auto select-none overflow-visible"
            style={{
              transform: "rotateX(34deg) rotateZ(-7deg)",
              transformOrigin: "50% 55%",
            }}
          >
            <svg
              viewBox="-20 -20 653 699"
              role="group"
              aria-label="Mapa ilustrado do Brasil com regioes de entrega"
              className="w-full h-auto block"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <g id={`mapa-brasil-${mapId}`}>
                  {allPaths.map(({ state }) => (
                    <path
                      key={state.id}
                      d={state.d}
                      stroke="var(--ink)"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  ))}
                </g>
                <linearGradient
                  id={`brilho-${mapId}`}
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="white" stopOpacity="0.55" />
                  <stop offset="50%" stopColor="white" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="black" stopOpacity="0.22" />
                </linearGradient>
                <filter id={`sombra-${mapId}`}>
                  <feGaussianBlur stdDeviation="9" />
                </filter>
              </defs>

              {/* (a) Sombra no chao */}
              <use
                href={`#mapa-brasil-${mapId}`}
                transform="translate(22 46)"
                fill="var(--ink)"
                opacity="0.35"
                filter={`url(#sombra-${mapId})`}
              />

              {/* (b) Espessura - 12 camadas empilhadas */}
              {Array.from({ length: 12 }).map((_, i) => {
                const offsetY = (12 - i) * 2;
                return (
                  <use
                    key={i}
                    href={`#mapa-brasil-${mapId}`}
                    transform={`translate(0 ${offsetY})`}
                    fill={i === 11 ? "#2a1d0e" : "#4a3418"}
                    stroke="var(--ink)"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                );
              })}

              {/* (c) Regioes coloridas */}
              {REGION_ORDER.map((region) => {
                const zoneInfo = ZONES[region];
                const pressed = inspectedKey === region;
                const focused = isFocused(region);
                const estados = BRAZIL_REGIONS[region];

                return (
                  <g
                    key={region}
                    role="button"
                    tabIndex={0}
                    aria-label={`Regiao ${zoneInfo.label}`}
                    aria-pressed={pressed || focused ? "true" : "false"}
                    onMouseEnter={() => setHoveredZone(region)}
                    onMouseLeave={() => setHoveredZone(null)}
                    onFocus={() => setFocusedZone(region)}
                    onBlur={() => setFocusedZone(null)}
                    onClick={() => handlePick(region)}
                    onKeyDown={handleKeyDown(region)}
                    className={`cursor-pointer transition-all duration-200 ${focused ? "translate-y-[-14px] filter-[brightness(1.12)_saturate(1.1)]" : ""}`}
                  >
                    {estados.map((state) => (
                      <g key={state.id}>
                        <path
                          d={state.d}
                          fill={zoneInfo.fill}
                          fillOpacity={pressed || focused ? 0.95 : 0.72}
                          stroke="var(--ink)"
                          strokeWidth="2.2"
                          strokeLinejoin="round"
                          vectorEffect="non-scaling-stroke"
                        />
                        <title>{state.nome}</title>
                        <g pointerEvents="none">
                          <path
                            d={state.d}
                            fill={`url(#brilho-${mapId})`}
                            fillOpacity={pressed || focused ? 0.6 : 0.4}
                            stroke="none"
                          />
                        </g>
                      </g>
                    ))}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="md:col-span-5 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {REGION_ORDER.map((key) => {
              const z = ZONES[key];
              const pressed = inspectedKey === key || focusedZone === key;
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
              <span className="badge badge-pago text-xs">{currentInfo.prazo}</span>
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
