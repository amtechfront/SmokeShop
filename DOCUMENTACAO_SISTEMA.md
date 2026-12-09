# Documentação do Sistema SmokeShop

> E-commerce de tabacaria (sedas, filtros, isqueiros, dichavadores, isqueiros, cinzeiros) com estilo roots, Next.js 16.4.6 + React 19 + TypeScript + Tailwind 4.3.3 + SQLite (@libsql/client) + Mercado Pago.

---

## 1. Resumo Geral

O SmokeShop é uma loja virtual baseada em Next.js App Router destinada a pequenos empreendedores do nicho de tabacaria/headshop. O cliente navega pelo catálogo, adiciona produtos à sacola, calcula frete pelo CEP e finaliza o pagamento pelo WhatsApp ou Mercado Pago (Pix ou Cartão). O painel administrativo permite gerenciar produtos, categorias, pedidos, cupons e configurações do site.

**Público-alvo:** lojistas de tabacaria que precisam de uma base simples, funcional e com identidade visual própria (cores terrosas, tipografia Shrikhand/Rubik, bordas grossas, sem neon).

---

## 2. Stack Tecnológica

| Camada | Tecnologia | Versão |
|--------|-----------|--------|
| Framework | Next.js | 16.4.6 |
| Frontend | React | 19.3 |
| Linguagem | TypeScript | 5.x |
| Estilização | Tailwind CSS | 4.3.3 |
| Banco de dados | SQLite via @libsql/client | local (arquivo) / Turso (produção) |
| Pagamentos | Mercado Pago SDK | Pix e Cartão |
| Formulários | Server Actions (`"use server"`) | Next.js |
| Gerenciamento de estado | React Context (CartProvider, CatalogProvider) | — |
| Deploy | Vercel / Node | — |
| Versionamento | Git (tags semânticas) | v1.0.0 |

---

## 3. Estrutura de Pastas (resumo)

```
SmokeShop/
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Home (fluxo harmônico)
│   │   ├── layout.tsx               # Root layout, metadata, AgeGate
│   │   ├── sitemap.ts / robots.ts   # SEO dinâmico
│   │   ├── produtos/
│   │   │   └── page.tsx             # Listagem filtrada por categoria
│   │   ├── produto/[slug]/
│   │   │   └── page.tsx             # Detalhe do produto + JSON-LD
│   │   ├── carrinho/
│   │   │   └── page.tsx             # Sacola + link checkout
│   │   ├── checkout/
│   │   │   ├── route.ts             # Cria pedido + preferência Mercado Pago (POST)
│   │   │   └── page.tsx             # Pix / Cartão (Mercado Pago)
│   │   ├── monte-seu-kit/
│   │   │   └── page.tsx             # Montagem personalizada de kit
│   │   ├── admin/(painel)/
│   │   │   ├── dashboard/page.tsx   # Visão geral da loja
│   │   │   ├── vitrine/page.tsx     # Aparência + configurações do kit
│   │   │   ├── produtos/page.tsx    # Admin produtos por categoria
│   │   │   ├── categorias/page.tsx  # Admin categorias
│   │   │   ├── cupons/page.tsx      # Admin cupons
│   │   │   ├── configuracoes/page.tsx
│   │   │   ├── pedidos/page.tsx     # Admin pedidos
│   │   │   ├── seguranca/page.tsx   # Relatório de segurança (requer auth)
│   │   │   └── layout.tsx           # Layout do painel admin
│   │   ├── api/
│   │   │   ├── checkout/route.ts    # Valida dados do cliente, cria pedido + preferência MP (POST)
│   │   │   ├── cupom/route.ts       # Só confere cupom, não cria pedido (POST)
│   │   │   ├── frete/route.ts       # Cálculo de frete por CEP (apenas CEP)
│   │   │   ├── pedido-whatsapp/route.ts
│   │   │   ├── pedido/[id]/route.ts # Consulta pública de pedido (sem dados pessoais)
│   │   │   ├── webhook/route.ts     # Webhook Mercado Pago
│   │   │   ├── honeypot/route.ts    # Honeypot — detecção de bots
│   │   │   └── seguranca/export/route.ts  # Exportação de relatório de segurança
│   │   └── confirmacao/page.tsx   # Página de confirmação de pedido
│   ├── components/
│   │   ├── Hero.tsx                 # Hero da home com sunburst
│   │   ├── ConfiancaBar.tsx         # Barra de confiança (3 selos)
│   │   ├── BestSellers.tsx          # Mais vendidos
│   │   ├── PromocoesSemana.tsx      # Produtos em promoção (preço de/por)
│   │   ├── HowItWorks.tsx           # Como funciona (3 passos)
│   │   ├── BrazilMap.tsx            # Mapa de entregas Brasil
│   │   ├── Faq.tsx                  # Perguntas frequentes (acordeão)
│   │   ├── CupomModal.tsx           # Modal de cupom de desconto
│   │   ├── CartAddedModal.tsx       # Confirmação ao adicionar à sacola
│   │   ├── AddToCart.tsx            # Botão de adicionar produto
│   │   ├── ProductCard.tsx          # Card do produto
│   │   ├── ProductArt.tsx           # SVG estilizado do produto
│   │   ├── ScrollReveal.tsx         # Animação de scroll (IntersectionObserver)
│   │   ├── Header.tsx               # Navegação + ícone carrinho com contador
│   │   ├── Footer.tsx               # Rodapé
│   │   ├── CartProvider.tsx         # Contexto do carrinho (localStorage)
│   │   ├── CatalogProvider.tsx      # Contexto do catálogo
│   │   └── AgeGate.tsx              # Verificação +18
│   ├── lib/
│   │   ├── db.ts                    # Conexão SQLite, schema, seed
│   │   ├── catalog.ts               # getProducts, getAdminProducts, getProductBySlug
│   │   ├── categories.ts            # CRUD de categorias
│   │   ├── frete.ts                 # Cálculo de frete por faixa de CEP
│   │   ├── rate-limit.ts            # Rate limit geral (60 req/min)
│   │   ├── rate-limit-checkout.ts   # Rate limit checkout (5 req/min)
│   │   ├── rate-limit-login.ts      # Rate limit login admin (3 req/min)
│   │   ├── auth.ts                  # Auth admin (scrypt, cookie __Host-admin_session)
│   │   ├── format.ts                # formatBRL, formatDateTime
│   │   ├── orders.ts                # Pedidos, estoque, geração de código
│   │   ├── ip-ban.ts                # Ban de IP por bruteforce
│   │   ├── audit-log.ts             # Log de auditoria do admin
│   │   ├── site-settings.ts         # Configurações da loja
│   │   ├── customer.ts              # Validação de dados do cliente
│   │   ├── pedido-publico.ts        # Consulta pública de pedido (sem dados pessoais)
│   │   ├── mp-signature.ts          # Assinatura do webhook Mercado Pago
│   │   └── security-log.ts          # Log de eventos de segurança
│   ├── data/
│   │   ├── categories.ts            # CATEGORIES (sedas, filtros, isqueiros, acessorios)
│   │   └── seed.ts                  # 35 produtos de exemplo (seed inicial)
│   └── types/
│       └── index.ts                 # Product, Category, CartItem, Coupon, etc.
├── public/
│   ├── assets/products/svg/         # SVGs dos produtos
│   ├── manifest.json                # PWA
│   └── favicon.svg
├── data/smokeshop.db                # Banco SQLite (gitignorado)
├── package.json, tsconfig.json
├── README.md
├── SECURITY.md
├── DOCUMENTACAO_SISTEMA.md
├── RELATORIO.md
├── RELATORIO_PENTEST.md
├── pentest-smokeshop.sh
├── CHAVES_INCIDENTES.md
└── scripts/                         # Scripts auxiliares (ex: gen-secret.js)
```

---

## 4. Banco de Dados (Schema)

O arquivo `src/lib/db.ts` contém o schema completo executado na primeira inicialização (`CREATE TABLE IF NOT EXISTS`):

### Tabelas
- **products** — id, slug, name, category, description, unit, price_cents, price_promo_cents, sku, stock, weight_g, width_cm, height_cm, depth_cm, category_id, art, image, images_json, variants_json, available, position, featured
- **categories** — id, name, slug, parent_id, position (suporta subcategorias)
- **config** — chave-valor genérico
- **site_settings** — frete grátis, age gate, WhatsApp, Instagram, CNPJ, cupom modal
- **coupons** — código, tipo (percent/fixed), valor, min_subtotal, max_uses, usado, expiração, ativo
- **banners** — imagem desktop/mobile, link, posição, ativo
- **orders** — id, canal, status, total, rastreio, dados do cliente, data, pagamento
- **order_items** — pedido, produto, nome, unidade, quantidade, preço unitário, variante
- **audit_logs** — ação, alvo, detalhes, IP, data

### Migrações
`MIGRATE_EXISTING` aplica `ALTER TABLE` em bancos criados antes de novas colunas (ignora erro se coluna já existir).

### Seed
Na primeira execução, se `products` estiver vazia, roda `seed()` que popula:
- 4 categorias: Sedas, Filtros, Isqueiros, Acessórios (com `ON CONFLICT DO NOTHING`)
- 35 produtos de exemplo (preços fictícios), incluindo:
  - Produtos com `pricePromo` (aparecem na seção Promoções da semana)
  - Produtos com `stock = 0` (estado esgotado)
  - Produtos `featured = true` (Mais Vendidos)

O banco `data/smokeshop.db` é **gitignorado** — só o código do seed entra no repositório.

---

## 5. Fluxo de Compra (Cliente)

1. **Home** — Hero → barra de confiança → Mais Vendidos → Promoções da semana → Como funciona → Mapa do Brasil → FAQ → Modal de cupom.
2. **Catálogo** (`/produtos`) — lista todos os produtos, filtros por categoria (Sedas, Filtros, Isqueiros, Acessórios).
3. **Detalhe** (`/produto/[slug]`) — imagem, preço, descrição, botão "Colocar na sacola", JSON-LD Product.
4. **Sacola** (`/carrinho`) — lista itens, stepper de quantidade, remoção, total, link WhatsApp, link "Pagar com Pix ou Cartão".
5. **Checkout** (`/checkout`) — pagamento Mercado Pago (Pix ou Cartão). Antes de pagar o cliente preenche dados de entrega (nome, WhatsApp, email, CEP, endereço). O pedido é criado na loja antes da preferência MP; o webhook confirma o pagamento e baixa o estoque; a página de confirmação mostra aprovado, em análise ou não concluído. Em falha, a sacola não é esvaziada e há botões "Tentar pagar de novo" e "Voltar para a sacola". O cupom valida via `/api/cupom` sem criar pedido.
6. **Pedido via WhatsApp** (`/api/pedido-whatsapp`) — gera pedido pronto com código, combina pagamento e entrega.

### Carrinho
- Persistido em `localStorage` (chave `cart-tabacaria`).
- Contador no ícone da sacola no Header.
- Modal `CartAddedModal` confirma adição com opções "Ver sacola" / "Continuar comprando" (redireciona para `/produtos`).

---

## 6. Painel Administrativo

Acesso protegido por senha (`ADMIN_PASSWORD`, hash scrypt em `src/lib/auth.ts`). Sessão via cookie `__Host-admin_session`.

### Rotas admin
- `/admin` — Painel principal
- `/admin/produtos` — Lista produtos agrupada por categoria em `<details>` (accordion fechado por padrão). Cada categoria mostra contagem e seus produtos. Produtos sem categoria vão em seção "Sem categoria". Ações: Salvar, Duplicar, Remover, À venda, Destaque. Formulário "Novo produto" no topo.
- `/admin/categorias` — Cadastro de categorias (nome, slug, posição, subcategoria opcional).
- `/admin/configuracoes` — Configurações do site (frete grátis, age gate, WhatsApp, cupom, etc.).
- `/admin/pedidos` — Gestão de pedidos e status.
- `/admin/vitrine` — Configuração de banners.
- `/admin/seguranca` — Relatório de segurança (requer `INCIDENT_VIEWER_SECRET`).
  - Cards de resumo (total, críticos, altos, médios, baixos)
  - Eventos por tipo com contagem
  - Tabela dos últimos 50 eventos (data, tipo, severidade, caminho, descrição)
  - Botão "Detalhes" para ver dados completos de cada evento (inclui metadata e mitigação)
  - Botão "Remover" para eventos críticos/altos
  - Lista de IPs bloqueados com botão "Desbanir"
  - Relatório de mitigação de erros
  - Exportação JSON/CSV via `/api/seguranca/export`

### SKU automático
Ao criar ou editar um produto com o campo SKU vazio, o sistema gera automaticamente no formato `PREFIX-000` baseado na categoria:
- Sedas → `SED-001`
- Filtros → `FIL-001`
- Isqueiros → `ISO-001`
- Acessórios → `ACC-001`
- Outras → `PRO-001`

Se o SKU já estiver preenchido, não é sobrescrito.

---

## 7. Segurança

Veja `SECURITY.md` para o documento completo de segurança.

### Resumo das camadas:

| Camada | Proteção |
|--------|----------|
| **CSP** | `script-src 'self'` em produção (sem `unsafe-inline`/`unsafe-eval`) |
| **X-Frame-Options** | `DENY` |
| **X-Content-Type-Options** | `nosniff` |
| **Referrer-Policy** | `strict-origin-when-cross-origin` |
| **Permissions-Policy** | `geolocation=(), microphone=(), camera=(), payment=()` |
| **HSTS** | `max-age=31536000; includeSubDomains` (produção) |
| **Cache** | `no-store, no-cache, must-revalidate` em rotas `/api/*` |

### Autenticação admin
- Senha com scrypt (salt + work factor) — nunca texto claro
- Cookie `__Host-admin_session` (HttpOnly, SameSite=Strict, Secure)
- `ADMIN_SESSION_SECRET` obrigatório (32+ caracteres)
- Rate limit dedicado: **3 req/min** por IP no login

### Rate limiting
- **60 req/min** por IP em rotas públicas (`src/lib/rate-limit.ts`)
- **5 req/min** por IP em checkout e pedido-whatsapp (`src/lib/rate-limit-checkout.ts`)
- **3 req/min** por IP no login admin (`src/lib/rate-limit-login.ts`)
- Ban temporário por bruteforce
- **Produção (Vercel)**: estado compartilhado via Upstash Redis (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`)
- **Desenvolvimento local**: fallback em memória quando Upstash não está configurado
- Prioriza headers de proxy confiável (`x-vercel-forwarded-for`, `x-real-ip`)
- `x-forwarded-for` só como fallback sem proxy na frente
- `x-vercel-ip` e `cf-connecting-ip` NÃO são usados (podem ser forjados pelo cliente na Vercel)

### Webhook Mercado Pago
- Assinatura HMAC-SHA256 com `timingSafeEqual` é obrigatória
- `MERCADOPAGO_WEBHOOK_SECRET` obrigatório
- Proteção contra replay (janela de 5 min)
- Idempotência por `mp_payment_id`
- Resposta sempre 200 OK (mesmo em erro interno)

### Banco de dados
- Todas as queries são parametrizadas (proteção contra SQL injection)

### Dados do cliente
- A consulta pública `/api/pedido/[id]` NÃO expõe nome, email, telefone ou endereço
- Apenas código do pedido, status, total, data, canal

### Erros
- Resposta 500 não expõe detalhes internos (stack trace, caminhos, mensagens de erro)

---

## 8. SEO e Performance

- **Metadata dinâmica** em `layout.tsx` e páginas de produto.
- **Open Graph / Twitter Cards** configurados.
- **Sitemap dinâmico** (`src/app/sitemap.ts`) e **robots.txt** (`src/app/robots.ts`).
- **JSON-LD Product** schema na página de produto.
- **PWA** (`public/manifest.json`, `favicon.svg`).
- **Preconnect** para `api.mercadopago.com`.
- **generateStaticParams** para rotas dinâmicas de produto.
- **CSS mobile-native**: `tap-highlight`, `text-size-adjust`, `overscroll-behavior`, `touch-action`.
- **Build**: compila com sucesso; `npm run lint` 0 erros.

> Limitação conhecida: `next dev` / `next start` não responde HTTP no Windows 10 (ambiente). O build compila, mas o servidor não envia resposta. Testado Node 20/22/24/26, com/sem Turbopack.

---

## 9. Componentes da Home (fluxo harmônico)

| Componente | Tipo | Função |
|------------|------|--------|
| `Hero` | Server | Apresentação com sunburst, confiança e CTA |
| `ConfiancaBar` | Client | 3 selos: WhatsApp, entrega combinada, +18 |
| `BestSellers` | Server | Produtos em destaque (`featured`) |
| `PromocoesSemana` | Server | Produtos com `pricePromo` (de/por) |
| `HowItWorks` | Server | 3 passos: escolher → pedir → receber |
| `BrazilMap` | Client | Mapa de entregas por região do Brasil |
| `Faq` | Client | Acordeão acessível com 7 perguntas |
| `CupomModal` | Client | Modal de cupom (abre sozinho 1x/sessão ou pelo ícone ticket) |

Todos usam a identidade visual de `src/app/globals.css`: cores creme/tinta/sol/folha/fogo, fontes Shrikhand/Rubik, bordas 3px, sombras duras, classes `.card`, `.btn-primary`, `.btn-secondary`, `.stripe`.

---

## 10. Como Rodar e Testar

```bash
# Instalar dependências
npm install

# Rodar build (produção)
npm run build

# Lint
npm run lint

# Testes (Vitest)
npm run test

# Verificar dependências vulneráveis
npm audit

# Iniciar servidor (Nota: no Windows 10 o servidor pode não responder HTTP — problema de ambiente)
npm run start
```

### Banco de dados
Na primeira inicialização, `src/lib/db.ts` cria as tabelas e roda o seed se `products` estiver vazio. O banco é salvo em `data/smokeshop.db` (gitignorado).

### Variáveis de ambiente
Criar `.env.local` com:

```
# Obrigatório
ADMIN_PASSWORD=sua_senha_aqui        # ou ADMIN_PASSWORD_HASH=scrypt:...
ADMIN_SESSION_SECRET=uma_string_longa_e_aleatoria_de_32_ou_mais_caracteres
MERCADOPAGO_ACCESS_TOKEN=seu_token
MERCADOPAGO_WEBHOOK_SECRET=seu_secret
INCIDENT_VIEWER_SECRET=uma_string_longa_e_aleatoria_de_16_ou_mais_caracteres

# Rate limit com Upstash Redis (obrigatório em produção na Vercel)
UPSTASH_REDIS_REST_URL=https://seu-upstash.vercel.dev
UPSTASH_REDIS_REST_TOKEN=seu_token_do_upstash

# Opcional
NEXT_PUBLIC_BASE_URL=http://localhost:3000
DATABASE_URL=file:./data/smokeshop.db   (desenvolvimento, usa SQLite local)
DATABASE_AUTH_TOKEN=                    (para Turso em produção)
```

### Como gerar o `ADMIN_PASSWORD_HASH`

```bash
node -e "const {scryptSync, randomBytes} = require('node:crypto'); const salt = randomBytes(16); const key = scryptSync('SUA_SENHA_AQUI', salt, 64); console.log('scrypt:' + salt.toString('hex') + ':' + key.toString('hex'));"
```

### Como gerar o `INCIDENT_VIEWER_SECRET`

```bash
node -e "const crypto = require('node:crypto'); const CHARS='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'; let s=''; for(let i=0;i<16;i++) s+=CHARS[crypto.randomInt(0,CHARS.length)]; console.log(s);"
```

---

## 11. Melhorias Sugeridas / Pendentes

1. **Páginas por marca**: o tipo `Product` não tem campo `marca`. Adicionar permitiria filtros como na referência sanhudoatacadista.com.br (Categoria → Marca → Produto).
2. **Fotos reais**: produtos usam SVGs gerados (`ProductArt`). Substituir por `next/image` com fotos reais quando disponíveis.
3. **Pagamento completo**: `MERCADOPAGO_ACCESS_TOKEN` e `WEBHOOK_SECRET` precisam ser configurados na Vercel para testar pagamento real end-to-end (fluxo de código já implementado e verificado com `tsc`, `lint` e `test`).
4. **Cache/ISR**: catálogo é `force-dynamic`; considerar revalidação para melhorar performance em produção.
5. **Mobile**: verificar comportamento do `BrazilMap` e `ScrollReavel` em touch devices.

---

## 12. Contato e Manutenção

- Desenvolvedor- Anderson Menegatti - AmTech
- Repositório: `github.com/amtechfront/SmokeShop.git`
- Branch principal: `main`
- Versionamento: tags semânticas (atual `v1.0.0`)
- Commit e push obrigatórios após alterações (conforme convenção do projeto)

---

