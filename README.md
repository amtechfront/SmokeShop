# SmokeShop

Projeto de treino de e-commerce: loja de sedas, filtros e artigos de tabacaria, com visual roots (verde, amarelo e vermelho), old school e psicodélico. Next.js (App Router), TypeScript, Tailwind CSS 4 e banco SQLite (libSQL). Os preços e produtos são fictícios.

## Como a compra funciona

1. A pessoa confirma que tem 18 anos ou mais, escolhe os produtos e monta a sacola.
2. Ao tocar em "Pedir pelo WhatsApp", o pedido é gravado no banco com um código e o WhatsApp abre com a mensagem pronta.
3. No painel (`/admin`) o dono confirma o pedido, marca como pago e enviado. O estoque baixa uma vez quando o pedido vira "pago" e volta se ele for cancelado.

## Rodar

```bash
npm install
cp .env.local.example .env.local   # no Windows: copy .env.local.example .env.local
npm run dev
```

Abra http://localhost:3000. Defina `ADMIN_PASSWORD` no `.env.local` para ativar o painel.

## Onde mexer

- Nome da loja: `src/lib/brand.ts`
- Número do WhatsApp: `src/lib/whatsapp.ts`
- Produtos, preços e estoque: pelo painel. Os dados iniciais ficam em `src/data/seed.ts`
- Categorias e desenhos: `src/data/categories.ts` e `src/components/ProductArt.tsx`

## Aviso importante

No Brasil, a venda e a propaganda de produtos de tabaco pela internet são proibidas (Lei 9.294/96 e RDC 840/2023 da Anvisa). Este projeto é só para estudo e não inclui produtos de tabaco. Antes de colocar uma loja assim no ar, confirme com um advogado ou contador o que pode ser vendido e anunciado.
