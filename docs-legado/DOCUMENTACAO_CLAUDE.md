# Documentação do SmokeShop para o Claude (estado atual do repositório)

Este arquivo descreve o que realmente existe no código do repositório `SmokeShop` no momento desta geração. Baseia-se na leitura direta dos arquivos-fonte (não no README desatualizado). É destinado a ser lido por outro agente (Claude) que precise entender ou modificar o sistema.

---

## 1. Visão geral

SmokeShop é um e-commerce de tabacaria/headshop (sedas, filtros, piteiras, dichavadores, isqueiros, cinzeiros) construído com:

- Next.js 16.4.6 (App Router, Webpack — script `dev` usa `next dev --webpack`)
- React 19.3.0 + React DOM 19.3.0
- TypeScript 5.x
- Tailwind CSS 4.3.3
- SQLite via `@libsql/client` (arquivo local `data/smokeshop.db` em dev; Turso em produção via `DATABASE_URL`/`DATABASE_AUTH_TOKEN`)
- Mercado Pago SDK (`mercadopago@^3`) para Pix/Cartão
- Vitest 3 para testes (25 testes passando, incluindo customer e orders-status)
- Build compila com sucesso; `npm run lint` sem erros

Limitação conhecida do ambiente: `next dev` / `next start` não responde HTTP no Windows 10 (problema de ambiente, não de código). O build compila.

Identidade visual: cores terrosas (creme/tinta/sol/folha/fogo), fontes Shrikhand e Rubik, bordas grossas, sem neon. SVGs dos produtos em `public/assets/products/svg/`.

Aviso legal (no README): preços e produtos são fictícios; projeto para estudo; venda/propaganda de tabaco online é restrita no Brasil.

---

## 2. Stack e scripts (`package.json`)

| Script | Comando | Finalidade |
|--------|---------|------------|
| `dev` | `next dev --webpack` | Servidor de desenvolvimento (Webpack) |
| `build` | `next build` | Build de produção |
| `start` | `next start` | Servidor de produção |
| `lint` | `eslint` | Lint do projeto |
| `test` | `vitest run` | Suite de testes (Vitest) |

Dependências principais: `next`, `react`, `react-dom`, `@libsql/client`, `mercadopago`.
DevDeps: `@tailwindcss/postcss`, `tailwindcss`, `eslint`, `eslint-config-next`, `typescript`, `vitest`, `jsdom`.

Variáveis de ambiente (`.env.local`, gitignorado):
- `NEXT_PUBLIC_BASE_URL` — URL pública da loja
- `ADMIN_PASSWORD` — senha do admin (texto claro, modo dev/legado)
- `ADMIN_PASSWORD_HASH` — hash scrypt (`scrypt:salt:hash`, recomendado)
- `ADMIN_SESSION_SECRET` — mínimo 32 caracteres, obrigatório para sessão (apenas este nome é aceito)
- `MERCADOPAGO_ACCESS_TOKEN` — token do Mercado Pago
- `MERCADOPAGO_WEBHOOK_SECRET` — segredo do webhook MP
- `DATABASE_URL` — `file:./data/smokeshop.db` (dev) ou Turso (prod)
- `DATABASE_AUTH_TOKEN` — token Turso (prod)

---

## 3. Banco de dados (`src/lib/db.ts`)

Arquivo `server-only`. Cria uma única conexão por processo (`globalForDb.__db`).

**Schema inicial (tabelas):**
- `products` — id, slug, name, category, description, unit, price_cents, price_promo_cents, sku, stock, weight_g, width_cm, height_cm, depth_cm, category_id, art, image, images_json, variants_json, available, position, featured
- `categories` — id, name, slug, parent_id, position (suporta subcategorias)
- `config` — chave-valor genérico
- `site_settings` — chave-valor (frete grátis, age gate, WhatsApp, Instagram, CNPJ, cupom modal, etc.)
- `coupons` — code, type (percent/fixed), value_cents, min_subtotal_cents, max_uses, used_count, expires_at, active
- `banners` — id, title, image_desktop, image_mobile, link_url, position, active
- `orders` — id, channel, status, total_cents, tracking_code, customer_name/phone/email, shipping_address, stock_applied, stock_restored, created_at, paid_at, mp_payment_id
- `order_items` — id, order_id, product_id, product_name, unit, quantity, unit_cents, variant_label
- `audit_logs` — id, action, target_id, details, ip, created_at

**Migrações:** `MIGRATE_EXISTING` aplica `ALTER TABLE` em bancos criados antes de novas colunas, ignorando erro se a coluna já existir.

**Seed:** na primeira execução, se `products` estiver vazia, roda `seed()` que popula 4 categorias (Sedas, Filtros, Isqueiros, Acessórios) via `src/data/categories.ts` e produtos via `src/data/seed.ts` (35 produtos de exemplo, preços fictícios, alguns com `pricePromo`, alguns esgotados `stock=0`, alguns `featured=true`). Usa `ON CONFLICT DO NOTHING` (idempotente).

O banco `data/smokeshop.db` é gitignorado; só o código do seed entra no repositório.

---

## 4. Rotas da aplicação (`src/app/`)

### Públicas
- `/` (`page.tsx`) — Home. `dynamic = "force-dynamic"`. Renderiza seções: Hero, ConfiancaBar, BestSellers, HowItWorks, PromocoesSemana, BrazilMap, Faq, CupomModal, ScrollArrow. Filtra produtos promocionais (`pricePromo < price`, até 4).
- `/produtos` (`produtos/page.tsx`) — Listagem filtrada por categoria.
- `/produto/[slug]` (`produto/[slug]/page.tsx`) — Detalhe do produto. `generateStaticParams` gera rotas estáticas a partir de `getProducts()`. Metadata dinâmica (title, description, Open Graph). JSON-LD `Product` schema. Exibe `ProductArt` (SVG) + `AddToCart`. 404 (`notFound`) se produto não existir ou indisponível.
- `/carrinho` (`carrinho/page.tsx`) — Sacola.
- `/checkout` (`checkout/page.tsx`) — Checkout (Pix/Cartão via Mercado Pago).
- `/confirmacao` (`confirmacao/page.tsx`) — Página de confirmação.
- `/monte-seu-kit` (`monte-seu-kit/page.tsx`) — Configurador de kit.

### Admin (`src/app/admin/`)
- `/admin/login` — Login do admin.
- `/admin/` — Painel principal (`(painel)/page.tsx`).
- `/admin/produtos` — Gerenciar produtos.
- `/admin/categorias` — Gerenciar categorias.
- `/admin/configuracoes` — Configurações do site.
- `/admin/cupons` — Cupons de desconto.
- `/admin/pedidos` — Pedidos e status; `/admin/pedidos/[id]` — detalhe.
- `/admin/vitrine` — Banners/vitrine.
- `/admin/clientes` — Clientes.
- `/admin/honeypot` — Página honeypot.
- `/admin/incidentes` — Gestão de incidentes/login.

### API (`src/app/api/`)
- `/api/checkout` (POST) — Valida dados de entrega (`cleanCustomer`/`validateCustomer`), cria o pedido via `createOrder` (canal `mercadopago`, com cupom e frete no total) antes de criar a preferência Mercado Pago; usa `smokeshop_<orderId>` como `external_reference`; retorna `orderId`; se a preferência falhar, cancela o pedido com `applyOrderStatus(id, "cancelado")`. `back_urls` e `notification_url` usam `NEXT_PUBLIC_BASE_URL` com fallback para `new URL(req.url).origin`. Recebe `customer` com nome, telefone, email e endereço.
- `/api/cupom` (POST) — Só confere o cupom e devolve o desconte. Não cria pedido nem abre pagamento.
- `/api/webhook` (POST) — Webhook do Mercado Pago. Assinatura obrigatória (`mp-signature.ts`), proteção contra replay (5 min), idempotência por `mp_payment_id`. Retorna **200 OK sempre** (mesmo em erro interno) para evitar que o MP marque o webhook como falho. Retorna erro genérico quando `MERCADOPAGO_WEBHOOK_SECRET` não está configurado.
- `/api/frete` (GET) — Calcula frete por CEP e subtotal.
- `/api/pedido-whatsapp` (POST) — Registra pedido para finalização pelo WhatsApp. Rate limit, valida cupom no servidor, chama `createOrder`, retorna `orderId`, `message`, `discountCents`, `couponApplied`.
- `/api/honeypot` (GET/POST/PUT/DELETE) — Honeypot: loga tentativas e retorna erro (detecção de bots).
- `/admin/config/route.ts`, `/admin/.env/route.ts` — rotas admin internas.
- `/admin/actions.ts` — Server Actions admin.

---

## 5. Camada de domínio (`src/lib/`)

| Arquivo | Responsabilidade |
|---------|-----------------|
| `db.ts` | Conexão SQLite, schema, seed, migrações |
| `catalog.ts` | `getProducts`, `getAdminProducts`, `getProductBySlug` (server-only) |
| `auth.ts` | Auth admin: scrypt, cookie de sessão, `isAdmin`, `requireAdmin`, `startSession`, `endSession`, `generateScryptHash` |
| `orders.ts` | `resolveLines`, `createOrder` (transação + validação de estoque contra race condition), `setOrderStatus`, `applyOrderStatus`, `getOrders`, `getOrder`, `orderMessage` |
| `coupons.ts` | Validação de cupom (`validateCoupon`) |
| `frete.ts` | Cálculo de frete por CEP |
| `rate-limit.ts` | Rate limit com trusted proxy headers (`x-vercel-ip`, `cf-connecting-ip`, `x-real-ip`; `x-forwarded-for` como fallback marcado) |
| `ip-ban.ts` | Bloqueio de IP por tentativas repetidas |
| `audit-log.ts` | Log de auditoria de ações no painel |
| `security-log.ts` | Log de eventos de segurança |
| `mercadopago.ts` | Integração Mercado Pago |
| `mp-signature.ts` | Assinatura/validação de webhook MP |
| `site-settings.ts` | Configurações da loja (chave-valor no banco) |
| `banners.ts` | CRUD de banners |
| `categories.ts` | CRUD de categorias |
| `brand.ts` | `BRAND` (nome da loja, sufixo) |
| `format.ts` | `formatBRL`, `formatDateTime` |
| `whatsapp.ts` | Número do WhatsApp |
| `admin-data.ts` | Dados do admin |
| `stats.ts` | Estatísticas |
| `migrations.ts` | Migrações auxiliares |
| `db-public.ts` | Versão pública do DB |
| `cart-text.ts` | Textos do carrinho |

---

## 6. Autenticação e sessão admin (`src/lib/auth.ts`)

- `adminEnabled()`: retorna true se `ADMIN_PASSWORD` definido.
- `passwordMatches(input)`: suporta (1) `scrypt:salt:hash` via `ADMIN_PASSWORD_HASH`, ou (2) `ADMIN_PASSWORD` em texto claro (modo legado/dev, compara SHA-256 com `timingSafeEqual`).
- Cookie de sessão: `__Host-admin_session` em produção, `admin_session` em dev (localhost HTTP não aceita `__Host-` sem Secure). `httpOnly`, `sameSite: strict`, `secure` só em produção, `maxAge` 8h.
- `sessionSecret()` exige `ADMIN_SESSION_SECRET` com 32+ caracteres.
- Assinatura do token via HMAC-SHA256; validação de expiração.
- `requireAdmin()` redireciona para `/admin/login` se não autenticado.

---

## 7. Pedidos e estoque (`src/lib/orders.ts`)

- `resolveLines(incoming)`: valida lista de itens (1-30, qty 1..`MAX_QTY_PER_LINE`), consulta produtos disponíveis, checa estoque, retorna `totalCents`.
- `createOrder(input)`: gera código alfanumérico (6 chars, alfabeto sem caracteres confusos `ABCDEFGHJKMNPQRSTUVWXYZ23456789`), insere ordem em transação, valida estoque **dentro da transação** (evita venda excessiva sob concorrência), insere `order_items`, incrementa `used_count` do cupom se aplicado, faz `logAudit`. Até 5 tentativas em caso de colisão de `UNIQUE` (código duplicado). Chamado pelo checkout Mercado Pago **antes** de criar a preferência (canal `mercadopago`), com cupom e frete no total. O `logAudit` do cupom grava **depois** do `tx.commit()` (evita `SQLITE_BUSY`).
- `applyOrderStatus(id, next, trackingCode, ip)`: aplica mudança de status (usado pelo webhook MP, que não tem cookie admin). Aplica/restaura estoque conforme `COUNTS_AS_SOLD` (`src/lib/order-labels.ts`). Status que baixam estoque vs. status que devolvem (`cancelado`, `reembolsado`). Registra `paid_at` e `tracking_code`. O `logAudit` grava **depois** do `tx.commit()` (evita `SQLITE_BUSY`). A devolução de estoque só ocorre com `mustRestore = shouldRestore && applied && !restored` (pedido cancelado sem nunca ter pago não devolve estoque que nunca saiu).
- `setOrderStatus` exige `requireAdmin`; `applyOrderStatus` não exige (destinado ao webhook).
- `orderMessage(code, lines, totalCents)`: monta mensagem para WhatsApp em BRL (pt-BR).

**Fluxo Mercado Pago:** `checkout/route.ts` chama `createOrder` → cria preferência com `external_reference: smokeshop_<orderId>` → cliente paga no MP → webhook valida assinatura e consulta o pagamento na API do MP → `applyOrderStatus(orderId, "pagamento_confirmado")` (ou `cancelado`) → `confirmacao/page.tsx` lê `status`/`collection_status` e `external_reference` e mostra tela de aprovado, em análise ou não concluído. Em falha, não esvazia a sacola e mostra botões "Tentar pagar de novo" e "Voltar para a sacola".

## 7b. Dados do cliente (`src/lib/customer.ts`)

- `CustomerInput`: nome, whatsapp, email, cep, rua, numero, complemento, bairro, cidade, uf.
- `cleanCustomer(raw)`: limpa e trunca dados vindos do navegador (ignora chaves desconhecidas).
- `validateCustomer(c)`: valida todos os campos (nome 3+ chars com letra, WhatsApp com DDD e 9 no 3º dígito se 11 dígitos, email, CEP 8 dígitos, rua 3+, número 1+, bairro 2+, cidade 2+, UF válida).
- `formatAddress(c)`: endereço em uma linha (`Rua, número (complemento) - bairro - cidade/UF - CEP XXXXX-XXX`).
- `normalizePhone(v)`, `formatPhone(v)`, `formatCep(v)`: utilitários de formatação.

---

## 8. Segurança

- Rate limit: 10 req/min por IP em rotas públicas e login; ban temporário por bruteforce. Prioriza headers de proxy confiável; `x-forwarded-for` só como fallback quando não há proxy na frente (evita bypass por IP spoofável).
- Webhook MP: assinatura obrigatória, replay protection (5 min), idempotência por `mp_payment_id`, erro genérico quando segredo não configurado.
- Honeypot `/api/honeypot`.
- IP ban (`ip-ban.ts`).
- Audit log (`audit-log.ts`).
- Todas as queries são parametrizadas (proteção contra SQL injection).
- Headers HTTP: CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`.
- CSP em dev com Turbopack requer `unsafe-eval` no `script-src`.
- CSRF/hydration: formulários usam `defaultValue` onde apropriado.

---

## 9. Componentes frontend (`src/components/`)

Componentes relevantes listados no working tree: `AddToCart`, `AddToCartButton`, `AdminKitConfigCard`, `AdminKitConfigForm`, `AgeGate`, `BestSellers`, `BestSellersClient`, `BrazilMap` (+ `brazil-map-data.ts`), `Carousel`, `CartAddedModal`, `CartProvider`, `CatalogProvider`, `ClearCartOnMount`, `ConfiancaBar`, `CupomBanner`, `CupomModal`, `CustomOrder`, `Faq`, `Footer`, `Header`, `Hero`, `HowItWorks`, `KitBuilderClient`, `KitBuilderContainer`, `KitCheckout`, `KitProgressBar`, `Perks`, `ProductArt`, `ProductCard`, `ProductGrid`, `ProductPreview`, `PromocoesSemana`, `ScrollArrow`, `ScrollReveal`, `SocialLinks`, `TopSellers`, `WhatsAppButton`, `WhatsAppOrderButton`.

Fluxo da home (`page.tsx`): Hero → ConfiancaBar → BestSellers (destaques `featured`) → HowItWorks → PromocoesSemana → BrazilMap → Faq → CupomModal, com `ScrollReveal` (IntersectionObserver) e `ScrollArrow` entre seções.

Configurador de kit (`monte-seu-kit`): componentes `KitBuilderClient`, `KitBuilderContainer`, `KitCheckout`, `KitProgressBar`; admin do kit via `AdminKitConfigCard`, `AdminKitConfigForm`.

---

## 10. Tipos (`src/types/`)

- `index.ts` — `Product`, `Category`, `CartItem`, `Coupon`, etc.
- `kit-builder.ts` — `KitConfig`, `DEFAULT_KIT_CONFIG`, `evaluateKitProgress` (marcos de desconto do kit).

---

## 11. Dados (`src/data/`)

- `categories.ts` — `CATEGORIES` (Sedas, Filtros, Isqueiros, Acessórios) + `MAX_QTY_PER_LINE` + `getCategory`.
- `seed.ts` — 35 produtos de exemplo para o seed inicial.
- `customize.ts` — dados de customização.

---

## 12. Testes (`src/lib/__tests__/`)

Suíte Vitest: `auth.test.ts`, `mp-signature.test.ts`, `orders.test.ts`, `rate-limit.test.ts`, `security-log.test.ts`, `setup.ts`, `empty-module.ts`. Histórico: 20 testes passando.

---

## 13. SEO / Performance / PWA

- `layout.tsx`: metadata dinâmica, Open Graph, Twitter Cards, JSON-LD `Organization`, preconnect para `api.mercadopago.com`, manifest PWA, favicon SVG.
- `sitemap.ts` / `robots.ts` — SEO dinâmico.
- JSON-LD `Product` na página de produto.
- `generateStaticParams` para rotas dinâmicas de produto.
- `skip-link` (Pular para o conteúdo), `lang="pt-BR"`.
- CSS mobile-native: `tap-highlight`, `text-size-adjust`, `overscroll-behavior`, `touch-action`.

---

## 14. Segurança

### Cabeçalhos HTTP (`next.config.ts`)
- **Content-Security-Policy:** Produção usa `script-src 'self'` (sem `unsafe-inline` nem `unsafe-eval`). Dev com Turbopack mantém `'unsafe-eval'` (requerido pelo React) e `'unsafe-inline'`. Estilos usam `'self'` em produção, `'self' 'unsafe-inline'` em dev.
- **Strict-Transport-Security:** `max-age=31536000; includeSubDomains` em produção.
- **X-Content-Type-Options:** `nosniff`
- **X-Frame-Options:** `DENY`
- **Referrer-Policy:** `strict-origin-when-cross-origin`
- **Permissions-Policy:** `geolocation=(), microphone=(), camera=(), payment=()`

### Autenticação administrativa (`src/lib/auth.ts`)
- **Senha:** `scrypt` (salt 16 bytes, chave 64 bytes) armazenada como `scrypt:salt:hash` em `ADMIN_PASSWORD_HASH`. Nunca texto claro nem SHA-256 simples.
- **Comparação:** `timingSafeEqual` (ataque de timing mitigado).
- **Sessão:** Cookie `__Host-admin_session` (produção) / `admin_session` (dev), `HttpOnly`, `SameSite=Strict`, `Secure=true` (produção), expiração 10h, assinado com HMAC-SHA256 usando `ADMIN_SESSION_SECRET`.
- **Segredo de sessão:** Apenas `ADMIN_SESSION_SECRET` é aceito (mínimo 32 caracteres). Aliases `SESSION_SECRET` / `JWT_SECRET` foram removidos. Falha rápido (lança erro) se não definido ou curto.

### Checkout e pedidos
- **Validação de entrada:** Todas as rotas de API (`checkout`, `cupom`, `pedido-whatsapp`) validam que `items` é um array não-vazio com no máximo 30 itens. `resolveLines` valida `productId` com regex `^[A-Za-z0-9_-]{4,64}$` e `quantity` como inteiro 1–20.
- **Preço e estoque:** Vêm sempre do banco. Validação de estoque dentro da transação (evita venda excessiva sob concorrência).
- **Dados do cliente:** Validados no servidor (`cleanCustomer`/`validateCustomer`). Não gravados em `localStorage` nem em log de segurança.
- **Cupom:** Rota `/api/cupom` só confere, não cria pedido.
- **Logs seguros:** O `catch` do checkout loga mensagem/status/causa sem expor o token do Mercado Pago.

### Webhook Mercado Pago
- Assinatura obrigatória (HMAC-SHA256 com `timingSafeEqual`).
- Não confia no corpo: consulta o pagamento diretamente na API do MP.
- Retorna **200 OK sempre** (mesmo em erro interno) para evitar que o MP marque o webhook como falho.
- Idempotência por `mp_payment_id`.

### Rate limit
- 10 requisições por minuto por IP.
- Prioriza headers de proxy confiável (`x-vercel-ip`, `cf-connecting-ip`, `x-real-ip`).
- IP ban temporário por tentativas repetidas.
- Em ambiente serverless (Vercel), gravação em disco é ignorada silenciosamente (sistema de arquivos somente-leitura); o rate limit funciona apenas em memória.

---

## 15. Como rodar (comandos verificados)

```bash
# Instalar dependências
npm install

# Build de produção (compila OK)
npm run build

# Lint
npm run lint

# Testes (Vitest)
npm run test

# Servidor de desenvolvimento (não responde HTTP no Windows 10 — problema de ambiente)
npm run dev

# Servidor de produção (mesma limitação no Windows 10)
npm run start
```

Primeira inicialização: `src/lib/db.ts` cria tabelas e roda o seed se `products` estiver vazio. Banco salvo em `data/smokeshop.db` (gitignorado).

Definir `.env.local` com `NEXT_PUBLIC_BASE_URL`, `ADMIN_PASSWORD` (ou `ADMIN_PASSWORD_HASH`), `ADMIN_SESSION_SECRET`, `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET`, `DATABASE_URL`.

---

## 15. Repositório

- Caminho: `C:\Users\Menao\Desktop\Workspace\SmokeShop`
- GitHub: `github.com/amtechfront/SmokeShop.git`
- Branch: `main`
- Tag semântica atual: `v1.0.0`
- Estado atual capturado em: `SmokeShop-estado-atual.tar.gz` (146 arquivos, 197 KB)
- Convenção: commitar + pushar após alterações; atualizar README.
