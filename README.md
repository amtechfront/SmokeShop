# SmokeShop

Projeto de e-commerce: loja de sedas, filtros e artigos de tabacaria, com visual roots, old school e psicodélico. Next.js 16 (App Router), TypeScript, Tailwind CSS 4 e banco SQLite (libSQL). Os preços e produtos são fictícios.

## Como a compra funciona

1. A pessoa confirma que tem 18 anos ou mais, escolhe os produtos e monta a sacola.
2. Ao pedir pelo WhatsApp, o pedido é gravado no banco com um código e o WhatsApp abre com a mensagem pronta.
3. No pagamento com cartão/Pix, o checkout abre uma preferência do Mercado Pago e redireciona para o ambiente seguro do MP.
4. O webhook do Mercado Pago confirma o pagamento e atualiza o status do pedido no painel.
5. No painel (`/admin`) o dono confirma o pedido, marca como pago e enviado. O estoque baixa uma vez quando o pedido vira "pago" e volta se ele for cancelado.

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
- Frete por CEP: `src/lib/frete.ts` e `src/app/api/frete/route.ts`
- Monte o seu kit (`/monte-seu-kit`): `src/types/kit-builder.ts`, `src/components/KitBuilderClient.tsx`, `src/components/KitBuilderContainer.tsx`, `src/components/KitProgressBar.tsx`, `src/components/KitCheckout.tsx`, `src/app/monte-seu-kit/page.tsx`. Configuração editável no painel em `/admin/vitrine` (`AdminKitConfigForm`), persistida em `site_settings` com log de auditoria. O fechamento do kit inclui cálculo de frete por CEP (respeitando frete grátis no estado do Marco 3) e seleção de pagamento Pix/Cartão em modo simulado (pré-integração Mercado Pago, pronto para plugar a API real).

## Segurança

- Senha do admin com `scrypt` (salt + work factor), nunca texto claro nem SHA-256 simples.
- Cookie de sessão `__Host-admin_session` (`HttpOnly`, `SameSite=Strict`, `Secure`).
- `ADMIN_SESSION_SECRET` obrigatório (32+ caracteres).
- Rate limit em rotas públicas e login (10 req/min por IP, ban temporário por bruteforce).
- Headers HTTP: CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`.
- Webhook do Mercado Pago com assinatura obrigatória, proteção contra replay e consulta direta ao MP antes de atualizar o pedido.

Veja `SECURITY.md` para o documento completo.

## Mercado Pago

Defina no `.env.local`:
- `MERCADOPAGO_ACCESS_TOKEN` — token de acesso do MP
- `MERCADOPAGO_WEBHOOK_SECRET` — segredo do webhook
- `NEXT_PUBLIC_BASE_URL` — URL pública da loja (ex: `http://localhost:3000`)

Rotas da API:
- `POST /api/checkout` — cria preferência de pagamento (itens + frete)
- `POST /api/webhook` — recebe notificações do Mercado Pago (assinatura obrigatória)
- `GET /api/frete?cep=...&subtotal=...` — calcula frete por região
- `POST /api/pedido-whatsapp` — registra pedido para finalização pelo WhatsApp

## Banco de dados

Desenvolvimento: SQLite local (`data/smokeshop.db`) via `@libsql/client`.
Produção: Turso (`DATABASE_URL` + `DATABASE_AUTH_TOKEN`).
Todas as queries são parametrizadas (proteção contra SQL injection).

## Aviso importante

No Brasil, a venda e a propaganda de produtos de tabaco pela internet são proibidas (Lei 9.294/96 e RDC 840/2023 da Anvisa). Este projeto é só para estudo e não inclui produtos de tabaco. Antes de colocar uma loja assim no ar, confirme com um advogado ou contador o que pode ser vendido e anunciado.
