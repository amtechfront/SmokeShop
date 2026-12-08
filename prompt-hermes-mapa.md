# Tarefa: corrigir a altura da seção "Cobertura por Região" na página inicial (SmokeShop)

Leia tudo antes de mexer em qualquer coisa. Esta tarefa é pequena e precisa: **substituir dois arquivos** copiando o código abaixo exatamente como está.

## O problema que isso resolve

A seção do mapa de entregas estava gigante: o mapa crescia pela largura da coluna, passava da altura da tela e era cortado embaixo. A causa era que a altura da seção não chegava até o mapa. Faltava `flex` na `<section>`, e o contêiner interno do `BrazilMap` não tinha altura, então os `h-full` não faziam nada.

O que eu quero: a seção ocupa a mesma altura da primeira tela da home (`100svh - 7.5rem`, a mesma regra do hero), com o mapa à esquerda, o seletor de regiões à direita, tudo cabendo sem cortar o mapa e sem rolagem dentro da seção.

## Onde cada arquivo vai

Os dois já existem no projeto. Apague o conteúdo inteiro de cada um e cole o código correspondente no lugar. É troca completa, não mesclar.

1. `src/app/page.tsx` (a home)
2. `src/components/BrazilMap.tsx` (o mapa)

## O que mudou em relação ao que está lá

Só classes de layout. Nenhum texto, cor, dado ou lógica mudou.

- `page.tsx`: a seção `mapa-brasil` ganhou `flex`, `min-h-[calc(100svh-7.5rem)]` e `md:h-[calc(100svh-7.5rem)]`. O `ScrollReveal` do mapa ganhou `flex min-h-0 flex-1 flex-col`.
- `BrazilMap.tsx`: o quadro, o card e o contêiner interno agora repassam a altura (`flex flex-col`, `min-h-0`, `flex-1`). O cabeçalho e a faixa de estrada têm `shrink-0`. O grid das colunas usa `md:grid-rows-[minmax(0,1fr)]`. O SVG do mapa é `h-full w-full`.

## Regras (importante)

1. Copie o código exatamente como está, sem "melhorar", reorganizar, renomear nem reformatar nada.
2. Altere somente esses dois arquivos. **Não mexa em nenhum outro.** Em especial, não toque em `src/app/confirmacao/page.tsx`, preço, frete, cupom, painel admin, `src/data`, `src/lib/mercadopago.ts`, webhook, checkout, `brazil-map-data` nem no CSS global.
3. Não instale pacote novo.
4. Antes de colar, rode `git diff --stat` e confira se `src/app/page.tsx` e `src/components/BrazilMap.tsx` estão como no último commit. Se tiver alguma alteração local nesses dois que não seja minha, **pare e me avise** antes de sobrescrever.
5. Se o `BrazilMap.tsx` do projeto tiver alguma diferença além das classes que listei (por exemplo, props novas ou outro import), **pare e me pergunte**.
6. Se der erro de build, corrija só o estritamente necessário dentro desses dois arquivos e me explique o que fez.

## Código

### 1) `src/app/page.tsx`

```tsx
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import BestSellers from "@/components/BestSellers";
import { BrazilMap } from "@/components/BrazilMap";
import PromocoesSemana from "@/components/PromocoesSemana";
import Faq from "@/components/Faq";
import { Marquee } from "@/components/Marquee";
import CupomModal from "@/components/CupomModal";
import { ScrollArrow } from "@/components/ScrollArrow";
import { ScrollReveal } from "@/components/ScrollReveal";
import { getProducts } from "@/lib/catalog";

// Cada seção ocupa uma tela e o conteúdo fica centralizado, sem sobrar vazio embaixo.
// Os ids ficam SÓ nestas <section>; os componentes de dentro não repetem o id.
const TELA = "flex min-h-[calc(100svh-5rem)] scroll-mt-20 flex-col justify-center overflow-hidden py-6 sm:py-10";

export default async function Home() {
  const allProducts = await getProducts();
  const promoProducts = allProducts
    .filter((p) => p.available && p.pricePromo && p.pricePromo < p.price)
    .slice(0, 3);

  return (
    <div className="min-h-screen">
      {/* Hero + letreiro de confiança cabem juntos na primeira tela */}
      <section id="hero" className="flex min-h-[calc(100svh-7.5rem)] scroll-mt-20 flex-col overflow-hidden">
        <Hero />
      </section>
      <Marquee />

      <section id="mais-vendidos" className={TELA}>
        <ScrollReveal delay={350} className="reveal-delay-3 flex flex-1 flex-col">
          <BestSellers />
        </ScrollReveal>
      </section>

      <section id="como-funciona" className={TELA}>
        <ScrollReveal delay={500} className="reveal-delay-3 flex flex-1 flex-col">
          <HowItWorks />
        </ScrollReveal>
      </section>

      {/* Sem promoção ativa, a seção inteira some (antes sobrava uma tela em branco) */}
      {promoProducts.length > 0 && (
        <section id="promocoes" className={`${TELA} border-y-[3px] border-ink bg-sun/25`}>
          <PromocoesSemana products={promoProducts} />
        </section>
      )}

      <section id="mapa-brasil" className="flex min-h-[calc(100svh-7.5rem)] scroll-mt-20 flex-col overflow-hidden md:h-[calc(100svh-7.5rem)]">
        <ScrollReveal delay={650} className="reveal-delay-3 flex min-h-0 flex-1 flex-col">
          <BrazilMap />
        </ScrollReveal>
      </section>

      <section id="perguntas-frequentes" className={TELA}>
        <Faq />
      </section>

      {/* O cupom é um modal: não precisa de uma tela só para ele */}
      <CupomModal />

      <ScrollArrow />
    </div>
  );
}
```

### 2) `src/components/BrazilMap.tsx`

```tsx
"use client";

import { useId, useState } from "react";
import type { KeyboardEvent } from "react";
import { BRAZIL_REGIONS } from "./brazil-map-data";

export type ShippingZoneKey = "sul" | "sudeste" | "centro-oeste" | "nordeste" | "norte";

export interface ShippingZoneInfo {
  key: ShippingZoneKey;
  label: string;
  prazo: string;
  destaque: string;
  fill: string;
  /** 1 a 5: quanto maior, mais rápida a entrega */
  rapidez: number;
}

const ZONES: Record<ShippingZoneKey, ShippingZoneInfo> = {
  sul: {
    key: "sul",
    label: "Sul",
    prazo: "5 dias úteis",
    destaque: "Base estadual & frete grátis conforme regra do kit",
    fill: "#6cc280",
    rapidez: 5,
  },
  sudeste: {
    key: "sudeste",
    label: "Sudeste",
    prazo: "4 a 5 dias úteis",
    destaque: "Envio rápido com rastreio",
    fill: "#4cb064",
    rapidez: 5,
  },
  "centro-oeste": {
    key: "centro-oeste",
    label: "Centro-Oeste",
    prazo: "6 dias úteis",
    destaque: "Despacho em embalagem discreta",
    fill: "#2f9e4f",
    rapidez: 4,
  },
  nordeste: {
    key: "nordeste",
    label: "Nordeste",
    prazo: "7 dias úteis",
    destaque: "Entrega para todo o litoral e interior",
    fill: "#2a8143",
    rapidez: 3,
  },
  norte: {
    key: "norte",
    label: "Norte",
    prazo: "9 dias úteis",
    destaque: "Envio protegido para kits e acessórios",
    fill: "#1f6b34",
    rapidez: 1,
  },
};

const REGION_KEYS: ShippingZoneKey[] = ["norte", "nordeste", "centro-oeste", "sudeste", "sul"];

interface BrazilMapProps {
  selectedZone?: ShippingZoneKey;
  onSelectZone?: (zone: ShippingZoneKey) => void;
}

export function BrazilMap({ selectedZone, onSelectZone }: BrazilMapProps) {
  const uid = useId().replace(/:/g, "");
  const [hoveredZone, setHoveredZone] = useState<ShippingZoneKey | null>(null);
  const [internalZone, setInternalZone] = useState<ShippingZoneKey>("sul");

  const activeKey = selectedZone ?? internalZone;
  const inspectedKey = hoveredZone ?? activeKey;
  const currentInfo = ZONES[inspectedKey];

  const handlePick = (key: ShippingZoneKey) => {
    setInternalZone(key);
    onSelectZone?.(key);
  };

  // "4 a 5 dias úteis" -> número grande "4 a 5" + legenda "dias úteis"
  const prazoPartes = currentInfo.prazo.match(/^(.*?)\s+(dias.*)$/);
  const prazoNumero = prazoPartes?.[1] ?? currentInfo.prazo;
  const prazoLegenda = prazoPartes?.[2] ?? "";

  return (
    <div className="relative h-full min-h-0 w-full flex-1 rounded-[18px] border-[6px] border-ink p-[4px] bg-ink shadow-[5px_5px_0_var(--ink)]">
      <section className="card flex h-full flex-col overflow-hidden p-0 text-ink rounded-[16px] border-[4px] border-leaf-bright" aria-label="Mapa de entregas por região">
      {/* Faixa de estrada no topo */}
      <div
        aria-hidden="true"
        className="h-3 shrink-0 border-b-[3px] border-ink"
        style={{
          background:
            "repeating-linear-gradient(-45deg, var(--ink) 0 10px, var(--sun) 10px 20px)",
        }}
      />

      <div className="flex min-h-0 flex-1 flex-col p-4 sm:p-6">
        <div className="mb-3 flex shrink-0 items-start justify-between gap-3 sm:mb-4">
          <div>
            <span className="badge" style={{ background: "var(--sun)" }}>
              ★ Mapa de Entregas
            </span>
            <h3 className="mt-2 text-2xl sm:text-3xl text-ink">Cobertura por Região</h3>
            <p className="mt-1 text-sm font-medium text-muted">
              Toque numa região do mapa e veja o prazo de chegada.
            </p>
          </div>

          {/* Carimbo postal */}
          <svg
            viewBox="0 0 120 120"
            aria-hidden="true"
            className="size-[76px] sm:size-[92px] shrink-0"
            style={{ transform: "rotate(-12deg)" }}
          >
            <defs>
              <path
                id={`${uid}-arco`}
                d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0"
              />
            </defs>
            <circle cx="60" cy="60" r="57" fill="none" stroke="var(--leaf)" strokeWidth="3.5" />
            <circle cx="60" cy="60" r="51" fill="none" stroke="var(--leaf)" strokeWidth="1.2" strokeDasharray="3 3" />
            <circle cx="60" cy="60" r="29" fill="var(--sun)" stroke="var(--leaf)" strokeWidth="3" />
            <text
              fontSize="10.5"
              fontWeight="800"
              fill="var(--leaf)"
              style={{ fontFamily: "var(--font-rubik), sans-serif" }}
            >
              <textPath href={`#${uid}-arco`} textLength="262" lengthAdjust="spacing">
                ENTREGA PARA TODO O BRASIL ★
              </textPath>
            </text>
            <text
              x="60"
              y="70"
              textAnchor="middle"
              fontSize="26"
              fill="var(--ink)"
              style={{ fontFamily: "var(--font-shrikhand), Georgia, serif" }}
            >
              BR
            </text>
          </svg>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 items-stretch gap-5 md:grid-cols-12 md:grid-rows-[minmax(0,1fr)]">
          {/* Painel do mapa: raios de sol, pontilhado e parafusos, cara de letreiro antigo */}
          <div
            className="relative h-full min-h-0 md:col-span-7 overflow-hidden rounded-[14px] border-[3px] border-ink"
            style={{
              boxShadow: "5px 5px 0 var(--ink)",
              backgroundColor: "var(--bg)",
              backgroundImage:
                "repeating-conic-gradient(from 0deg at 50% 58%, rgba(47,158,79,0.26) 0 7.5deg, rgba(242,183,5,0.2) 7.5deg 15deg)",
            }}
          >
            {/* Pontilhado de impressão antiga */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.14]"
              style={{
                backgroundImage: "radial-gradient(var(--ink) 1.1px, transparent 1.6px)",
                backgroundSize: "13px 13px",
              }}
            />

            {/* Parafusos nos cantos */}
            {["left-2 top-2", "right-2 top-2", "left-2 bottom-2", "right-2 bottom-2"].map((pos) => (
              <span
                key={pos}
                aria-hidden="true"
                className={`absolute ${pos} size-3 rounded-full border-2 border-ink bg-bg-soft`}
              >
                <span className="absolute left-1/2 top-1/2 h-[2px] w-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-ink" />
              </span>
            ))}

            {/* Bússola */}
            <svg
              viewBox="0 0 48 48"
              aria-hidden="true"
              className="absolute right-4 top-4 size-11"
            >
              <circle cx="24" cy="24" r="21" fill="var(--bg-soft)" stroke="var(--ink)" strokeWidth="3" />
              <path d="M24 7 L29 24 L24 21 L19 24 Z" fill="var(--fire)" stroke="var(--ink)" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M24 41 L29 24 L24 27 L19 24 Z" fill="var(--bg)" stroke="var(--ink)" strokeWidth="1.8" strokeLinejoin="round" />
            </svg>

            <div className="relative flex h-full min-h-0 items-center justify-center px-4 pb-12 pt-8" style={{ perspective: "900px" }}>
              <svg
                viewBox="-20 -20 653 699"
                preserveAspectRatio="xMidYMid meet"
                role="group"
                aria-label="Mapa do Brasil com as regiões de entrega"
                className="h-full min-h-0 w-full select-none overflow-hidden"
                style={{
                  transform: "rotateX(34deg) rotateZ(-7deg)",
                  transformOrigin: "50% 55%",
                  transformStyle: "preserve-3d",
                }}
              >
                <defs>
                  {/* Silhueta do país, reaproveitada na sombra, na espessura e no brilho */}
                  <g id={`${uid}-pais`}>
                    {REGION_KEYS.flatMap((key) =>
                      BRAZIL_REGIONS[key].map((st) => <path key={st.id} d={st.d} />)
                    )}
                  </g>
                  <linearGradient id={`${uid}-brilho`} x1="0" y1="0" x2="0.7" y2="1">
                    <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
                    <stop offset="0.35" stopColor="#fff" stopOpacity="0.08" />
                    <stop offset="1" stopColor="#000" stopOpacity="0.22" />
                  </linearGradient>
                  <filter id={`${uid}-borrao`} x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="9" />
                  </filter>
                </defs>

                {/* Sombra projetada no chão */}
                <use
                  href={`#${uid}-pais`}
                  transform="translate(22 46)"
                  fill="#17110b"
                  opacity="0.35"
                  filter={`url(#${uid}-borrao)`}
                  aria-hidden="true"
                />

                {/* Espessura: várias cópias empilhadas para baixo, como um bloco de papelão */}
                <g aria-hidden="true">
                  {Array.from({ length: 12 }, (_, i) => (
                    <use
                      key={i}
                      href={`#${uid}-pais`}
                      transform={`translate(0 ${(12 - i) * 2})`}
                      fill={i === 0 ? "#2a1d0e" : "#4a3418"}
                      stroke="var(--ink)"
                      strokeWidth={i === 0 ? 9 : 6}
                      strokeLinejoin="round"
                    />
                  ))}
                </g>

                {/* Topo: regiões coloridas, clicáveis; a região em foco "salta" para cima */}
                {REGION_KEYS.map((key) => {
                  const zone = ZONES[key];
                  const ativa = inspectedKey === key;
                  return (
                    <g
                      key={key}
                      role="button"
                      tabIndex={0}
                      aria-label={`${zone.label}: ${zone.prazo}`}
                      aria-pressed={activeKey === key}
                      className="cursor-pointer outline-none"
                      fill={zone.fill}
                      stroke="var(--ink)"
                      strokeWidth={2.2}
                      strokeLinejoin="round"
                      style={{
                        transform: `translateY(${ativa ? -14 : 0}px)`,
                        transition: "transform 0.2s ease-out, filter 0.2s",
                        filter: ativa ? "brightness(1.12) saturate(1.1)" : "none",
                      }}
                      onMouseEnter={() => setHoveredZone(key)}
                      onMouseLeave={() => setHoveredZone(null)}
                      onFocus={() => setHoveredZone(key)}
                      onBlur={() => setHoveredZone(null)}
                      onClick={() => handlePick(key)}
                      onKeyDown={(e: KeyboardEvent<SVGGElement>) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handlePick(key);
                        }
                      }}
                    >
                      {BRAZIL_REGIONS[key].map((st) => (
                        <path key={st.id} d={st.d} vectorEffect="non-scaling-stroke">
                          <title>{st.nome}</title>
                        </path>
                      ))}
                      {/* Brilho de desenho animado por cima da cor */}
                      <g
                        fill={`url(#${uid}-brilho)`}
                        stroke="none"
                        pointerEvents="none"
                        aria-hidden="true"
                      >
                        {BRAZIL_REGIONS[key].map((st) => (
                          <path key={st.id} d={st.d} />
                        ))}
                      </g>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Plaquinha de rodapé */}
            <div className="absolute bottom-3 left-4 flex items-center gap-2">
              <span className="rounded-full border-2 border-ink bg-sun px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
                27 estados
              </span>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted">
                Clique ou passe o mouse
              </span>
            </div>
          </div>

          {/* Seletor + bilhete com os dados da região */}
          <div className="md:col-span-5 flex flex-col gap-4 overflow-y-auto min-h-0">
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

            <div
              className="flex flex-1 flex-col overflow-hidden min-h-0 rounded-[14px] border-[3px] border-ink bg-bg-soft"
              style={{ boxShadow: "5px 5px 0 var(--ink)" }}
              aria-live="polite"
            >
              {/* Cabeçalho do bilhete */}
              <div className="flex items-center justify-between gap-2 border-b-[3px] border-dashed border-ink px-4 py-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-muted">
                    Destino
                  </p>
                  <p className="flex items-center gap-2 font-display text-2xl leading-none text-ink">
                    <span
                      aria-hidden="true"
                      className="size-4 shrink-0 rounded-full border-[3px] border-ink"
                      style={{ background: currentInfo.fill }}
                    />
                    <span className="truncate">{currentInfo.label}</span>
                  </p>
                </div>
                <span className="badge badge-pago text-xs">Com rastreio</span>
              </div>

              {/* Prazo em destaque */}
              <div className="px-4 pt-4">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-muted">
                  Prazo estimado
                </p>
                <p className="flex items-baseline gap-2 text-ink">
                  <span className="font-display text-5xl leading-none">{prazoNumero}</span>
                  <span className="text-sm font-extrabold uppercase">{prazoLegenda}</span>
                </p>
              </div>

              {/* Medidor de rapidez */}
              <div className="px-4 pt-3">
                <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-muted">
                  Rapidez
                </p>
                <div
                  role="img"
                  aria-label={`Rapidez ${currentInfo.rapidez} de 5`}
                  className="flex gap-1.5"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span
                      key={n}
                      className="h-3.5 flex-1 rounded-[4px] border-2 border-ink"
                      style={{
                        background: n <= currentInfo.rapidez ? "var(--leaf-bright)" : "transparent",
                      }}
                    />
                  ))}
                </div>
              </div>

              <p className="px-4 pb-4 pt-3 text-sm font-medium text-ink">
                ✓ {currentInfo.destaque}
              </p>

              {/* Código de barras decorativo */}
              <div
                aria-hidden="true"
                className="mt-auto h-7 border-t-[3px] border-ink"
                style={{
                  background:
                    "repeating-linear-gradient(90deg, var(--ink) 0 2px, transparent 2px 5px, var(--ink) 5px 6px, transparent 6px 11px, var(--ink) 11px 14px, transparent 14px 17px)",
                }}
              />
            </div>
          </div>
        </div>
      </div>
      </section>
    </div>
  );
}

export default BrazilMap;
```

## Depois de colar

1. Rodar `npx tsc --noEmit` e `npm run build`. Os dois precisam passar.
2. Rodar `npm run dev`, abrir a home e conferir em 1366x768, 1536x864 e 1920x1080:
   - A seção do mapa tem a mesma altura da primeira tela. Meça no DevTools (Elements, selecionar a `<section id="mapa-brasil">`) e me diga os dois valores: o dela e o do hero.
   - O título, o mapa inteiro e o card da direita aparecem de uma vez, sem cortar e sem barra de rolagem dentro da seção.
   - Mapa à esquerda e seletor de regiões à direita, ocupando toda a largura.
   - Rolando com o mouse, a tela encaixa no hero, depois nas seções seguintes, uma de cada vez, como antes.
   - No celular (largura de 390px), as duas colunas empilham e nada fica cortado nem sobreposto.
   - Clicar numa região do mapa, e nos botões Sul, Sudeste, Centro-Oeste, Nordeste e Norte, continua trocando o card do prazo.
3. Se estiver tudo certo, commit com a mensagem `fix(home): altura da seção Cobertura por Região igual à da primeira tela` e push na main.

## O que me devolver

- O resultado do `git status` final, mostrando que só esses dois arquivos mudaram.
- O resultado do build.
- As alturas medidas (seção do mapa e hero) nos três tamanhos de tela.
- Qualquer coisa que você tenha precisado ajustar.
