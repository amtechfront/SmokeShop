# SmokeShop

E-commerce de produtos para tabacaria — sedas, piteiras, dichavadores, isqueiros, cinzeiros e acessórios artesanais.

## Versão atual

**v1.0.0** — Lançamento inicial com build, testes e CI/CD configurados.

## Visão geral

Loja virtual desenvolvida com Next.js, React, TypeScript, Tailwind CSS, SQLite (@libsql/client) e Mercado Pago, com foco em segurança e desempenho. Espelha a arquitetura e fluxo de dados do projeto connect-art.

## Funcionalidades

| Módulo | Recursos |
|--------|----------|
| Loja | Catálogo, carrinho (localStorage), checkout Mercado Pago, confirmação |
| Produto | Detalhe com SVGs vetoriais, personalização (estampa, cor, posição) |
| Admin | Login (scrypt + cookie), dashboard pedidos, CRUD produtos/estampas |
| Segurança | CSP, rate limit, IP ban, security log, honeypots, assinatura webhook MP |
| Relatórios | Incidentes de segurança, stats por severidade/tipo, IPs banidos |
| Testes | 20 testes (auth, orders, mp-signature, rate-limit, security-log) |
| CI/CD | Lint, type check, testes, build, security audit, deploy |

## Produtos iniciais (10 itens)

- Seda King Size Slim — R$ 4,90
- Seda King Size Regular — R$ 4,50
- Piteira de Vidro — R$ 12,90
- Piteira de Madeira — R$ 15,90
- Dichavador de Metal 4 Partes — R$ 35,90
- Dichavador de Acrílico 2 Partes — R$ 18,90
- Isqueiro Clipper — R$ 14,90
- Cinzeiro de Vidro — R$ 22,90
- Cachimpo de Vidro — R$ 29,90
- Moedor Elétrico de Ervas — R$ 89,90

## Stack

| Camada | Tecnologia | Versão |
|--------|-----------|--------|
| Framework | Next.js (App Router) | 16.4.6 |
| React | React | 19.3.0 |
| Linguagem | TypeScript | ^5 |
| Estilização | Tailwind CSS | 4.3.3 |
| Banco de dados | @libsql/client (SQLite local / Turso) | ^0.18.0 |
| Pagamentos | Mercado Pago SDK | ^3.6.2 |
| Testes | Vitest + jsdom | ^2.0.0 / ^24.0.0 |

## Estrutura de pastas

```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx            # Home (loja)
│   ├── layout.tsx          # Root layout
│   ├── globals.css         # Design system + tokens
│   ├── carrinho/page.tsx   # Sacola
│   ├── checkout/page.tsx   # Checkout → Mercado Pago
│   ├── confirmacao/page.tsx# Pós-pagamento
│   ├── produto/[slug]/page.tsx # Detalhe do produto
│   ├── personalizar/[slug]/page.tsx # Personalização
│   ├── api/
│   │   ├── checkout/route.ts     # Cria pedido + preferência MP
│   │   ├── webhook/route.ts      # Webhook MP (assinatura validada)
│   │   ├── pedido-whatsapp/route.ts # Pedido via WhatsApp
│   │   └── honeypot/route.ts     # Honeypot API
│   └── admin/
│       ├── login/page.tsx        # Login admin
│       ├── (painel)/layout.tsx   # Layout protegido do painel
│       ├── (painel)/page.tsx     # Dashboard pedidos + resumo
│       ├── (painel)/produtos/page.tsx # CRUD preço/estoque
│       ├── (painel)/estampas/page.tsx # CRUD estampas
│       ├── (painel)/pedidos/[id]/page.tsx # Detalhe + status
│       ├── honeypot/page.tsx     # Honeypot admin
│       ├── incidentes/page.tsx   # Relatórios de segurança
│       ├── incidentes/login/page.tsx # Login relatórios
│       ├── incidentes/logout/action.ts # Logout relatórios
│       └── actions.ts            # Server Actions (login, logout, atualizar produto, status, estampas)
├── components/             # Componentes React
│   ├── CartProvider.tsx    # Carrinho (localStorage)
│   ├── CatalogProvider.tsx # Catálogo (server → client)
│   ├── ProductGrid.tsx     # Grade de produtos
│   ├── ProductCard.tsx     # Card individual (SVG)
│   ├── ProductPreview.tsx  # Preview SVG do produto
│   ├── AddToCartButton.tsx # Botão adicionar ao carrinho (cliente)
│   ├── Personalizador.tsx  # Personalizador de produto
│   ├── CustomOrder.tsx     # Como funciona
│   ├── Header.tsx          # Cabeçalho com contador de sacola
│   ├── Footer.tsx
│   ├── Hero.tsx
│   ├── Perks.tsx
│   ├── ClearCartOnMount.tsx
│   ├── Shirt.tsx
│   ├── ShirtPreview.tsx
│   ├── StampGlyph.tsx
│   ├── WhatsAppButton.tsx
│   └── WhatsAppOrderButton.tsx
├── data/
│   ├── seed.ts             # 10 produtos iniciais
│   ├── stamps.ts           # 10 estampas iniciais
│   └── customize.ts        # Cores, tamanhos, variantes
├── lib/
│   ├── db.ts               # Conexão SQLite, schema, seed automático
│   ├── catalog.ts          # Leitura produtos do banco
│   ├── orders.ts           # Criação de pedidos, estoque, webhook status
│   ├── admin-data.ts       # Listagem pedidos, resumo
│   ├── auth.ts             # Sessão admin (scrypt + cookie assinado)
│   ├── mercadopago.ts      # Cliente Mercado Pago
│   ├── mp-signature.ts     # Validação de assinatura webhook MP
│   ├── order-labels.ts     # Status de pedido e rótulos
│   ├── format.ts           # Formatação BRL e data/hora (pt-BR)
│   ├── cart-text.ts        # Descrição de item do carrinho
│   ├── rate-limit.ts       # Rate limit em memória (IP)
│   ├── ip-ban.ts           # Bloqueio de IP por tentativas falhas
│   ├── security-log.ts     # Log de eventos de segurança + incident auth
│   ├── whatsapp.ts         # URL do WhatsApp
│   └── migrations.ts       # Controle de migrações versionadas
└── types/index.ts          # Tipos: Product, Variant, CartItem, Stamp, etc.

public/
└── assets/products/svg/    # SVGs vetoriais de cada produto (10 itens)
```

## Fluxo de dados

### Carrinho (cliente)
- `CartProvider` gerencia estado em React + persistência em `localStorage`.
- Itens têm: `productId`, `variantId`, `name`, `size`, `price`, `quantity`, `stock`.

### Checkout (site)
1. Cliente envia itens (`variantId` + `quantity`) para `POST /api/checkout`.
2. Servidor valida preços/estoque no banco (`resolveLines`), nunca confia no preço do cliente.
3. Cria o pedido com status `aguardando_pagamento` (transação com checagem de estoque).
4. Cria preferência no Mercado Pago com `external_reference = order.id`.
5. Redireciona o cliente para o `init_point` do MP.
6. Webhook do MP valida assinatura, consulta o pagamento no MP, atualiza status do pedido e baixa/estorna estoque.
7. Página `/confirmacao` exibe resultado e limpa o carrinho.

### Pedido via WhatsApp
`POST /api/pedido-whatsapp` recebe itens, cria pedido com status `aguardando_contato`, gera mensagem pronta.

### Pedidos (admin)
- Listagem com filtro por status, resumo (aguardando, pagos/enviados, valor vendido).
- Detalhe do pedido com itens, total, status do pagamento MP.
- Mudança de status via Server Action, que acerta estoque automaticamente.

## Painel Admin

**Autenticação:** senha única (`ADMIN_PASSWORD`), hash scrypt em `ADMIN_PASSWORD_HASH`, sessão via cookie `__Host-admin_session` (assinado HMAC-SHA256, expiração 10h).

**Rotas:**
| Rota | Função |
|------|--------|
| `/admin/login` | Login (senha) |
| `/admin` | Dashboard: pedidos, filtro por status, cards resumo |
| `/admin/produtos` | CRUD preço, disponibilidade, estoque por variante |
| `/admin/estampas` | CRUD estampas (nome, desenho, cores, ativo/inativo) |

**Variáveis de ambiente necessárias (`.env.local`):**
```env
MERCADOPAGO_ACCESS_TOKEN=seu_token_aqui
NEXT_PUBLIC_BASE_URL=http://localhost:3000
MERCADOPAGO_WEBHOOK_SECRET=seu_segredo_webhook
ADMIN_PASSWORD=senha_forte
ADMIN_SESSION_SECRET=texto_longo_aleatorio_32_plus_caracteres
DATABASE_URL=
DATABASE_AUTH_TOKEN=
INCIDENT_VIEWER_SECRET=segredo_relatorios_16_plus_caracteres
```

## Scripts

```bash
npm run dev    # Servidor de desenvolvimento
npm run build  # Build de produção
npm run start  # Servidor de produção
npm run lint   # ESLint
npm run test   # Vitest
```

## Segurança

Consulte `SECURITY.md` para a arquitetura completa de segurança (cabeçalhos HTTP, autenticação admin, webhook MP, banco de dados, checkout, variáveis de ambiente e roadmap).

## Versionamento

Este projeto segue versionamento semântico (SemVer). Cada release recebe uma tag git (ex: `v1.0.0`). O changelog é mantido no commit de cada versão.

## Licença

Privado.
