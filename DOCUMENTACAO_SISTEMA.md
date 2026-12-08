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
| Framework | Next.js | 16.4.6 (Webpack) |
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
│   │   │   ├── route.ts               # Cria pedido + preferência Mercado Pago (POST)
│   │   │   └── page.tsx             # Pix / Cartão (Mercado Pago)
│   │   ├── monte-seu-kit/
│   │   │   └── page.tsx             # Montagem personalizada de kit
│   │   ├── admin/(painel)/
│   │   │   ├── produtos/page.tsx    # Admin produtos por categoria (accordion)
│   │   │   ├── categorias/page.tsx  # Admin categorias
│   │   │   ├── configuracoes/page.tsx
│   │   │   └── ...
│   │   ├── api/
│   │   │   ├── checkout/route.ts   # Valida dados do cliente, cria pedido + preferência MP (POST)
│   │   │   ├── cupom/route.ts      # Só confere cupom, não cria pedido (POST)
│   │   │   ├── frete/route.ts       # Cálculo de frete por CEP
│   │   │   ├── pedido-whatsapp/route.ts
│   │   │   ├── webhook/route.ts     # Webhook Mercado Pago
│   │   │   └── ...
│   │   └── ...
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
│   │   ├── rate-limit.ts            # Rate limit com trusted proxy headers
│   │   ├── auth.ts                  # Admin password (scrypt)
│   │   ├── format.ts                # formatBRL, formatDateTime
│   │   ├── orders.ts, ip-ban.ts, audit-log.ts, site-settings.ts
│   │   └── ...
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
└── RELATORIO.md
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
- Modal `CartAddedModal` confirma adição com opções "Ver sacola" / "Continuar comprando" (agora redireciona para `/produtos`).

---

## 6. Painel Administrativo

Acesso protegido por senha (`ADMIN_PASSWORD`, hash scrypt em `src/lib/auth.ts`). Sessão via cookie.

### Rotas admin
- `/admin` — Painel principal
- `/admin/produtos` — Lista produtos agrupada por categoria em `<details>` (accordion fechado por padrão). Cada categoria mostra contagem e seus produtos. Produtos sem categoria vão em seção "Sem categoria". Ações: Salvar, Duplicar, Remover, À venda, Destaque. Formulário "Novo produto" no topo.
- `/admin/categorias` — Cadastro de categorias (nome, slug, posição, subcategoria opcional).
- `/admin/configuracoes` — Configurações do site (frete grátis, age gate, WhatsApp, cupom, etc.).
- `/admin/pedidos` — Gestão de pedidos e status.
- `/admin/vitrine` — Configuração de banners.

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

Resumo:
- **Rate limit** (`src/lib/rate-limit.ts`): prioriza headers de proxy confiável (`x-vercel-ip`, `cf-connecting-ip`, `x-real-ip`); `x-forwarded-for` é fallback marcado. Limite: 10 req/min por IP com ban temporário por bruteforce.
- **Webhook Mercado Pago**: retorna **200 OK sempre** (mesmo em erro interno) para evitar que o MP marque o webhook como falho; retorna erro genérico quando `MERCADOPAGO_WEBHOOK_SECRET` não está configurado (não vaza motivo interno). Assinatura HMAC-SHA256 com `timingSafeEqual` é obrigatória.
- **Honeypot** (`/api/honeypot`): detecção de bots.
- **IP ban** (`src/lib/ip-ban.ts`): bloqueia tentativas repetidas de login.
- **Audit log** (`src/lib/audit-log.ts`): registra ações no painel.
- **CSRF/hydration**: formulários aninhados corrigidos; inputs usam `defaultValue` onde apropriado.
- **CSP**: em produção usa `script-src 'self'` (sem `unsafe-inline` nem `unsafe-eval`); em dev com Turbopack requer `'unsafe-eval'`. Em produção também envia `Strict-Transport-Security` (HSTS).
- **Segredo de sessão**: apenas `ADMIN_SESSION_SECRET` (mínimo 32 caracteres); aliases `SESSION_SECRET` / `JWT_SECRET` foram removidos. Falha rápido se não definido ou curto.
- **Validação de entrada em rotas de API**: `checkout`, `cupom` e `pedido-whatsapp` validam que `items` é array não-vazio com no máximo 30 itens. `resolveLines` valida `productId` com regex `^[A-Za-z0-9_-]{4,64}$` e `quantity` como inteiro 1–20.
- **Log seguro**: o `catch` do checkout loga mensagem/status/causa sem expor o token do Mercado Pago.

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

# TypeScript
npx tsc --noEmit

# Iniciar servidor (Nota: no Windows 10 o servidor pode não responder HTTP — problema de ambiente)
npm run start
```

### Banco de dados
Na primeira inicialização, `src/lib/db.ts` cria as tabelas e roda o seed se `products` estiver vazio. O banco é salvo em `data/smokeshop.db` (gitignorado).

### Variáveis de ambiente
Criar `.env.local` com:
```
NEXT_PUBLIC_BASE_URL=http://localhost:3000
ADMIN_PASSWORD=sua_senha_aqui
MERCADOPAGO_ACCESS_TOKEN=seu_token
MERCADOPAGO_WEBHOOK_SECRET=seu_secret
DATABASE_URL=file:./data/smokeshop.db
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

- Repositório: `github.com/amtechfront/SmokeShop.git`
- Branch principal: `main`
- Versionamento: tags semânticas (atual `v1.0.0`)
- Commit e push obrigatórios após alterações (conforme convenção do projeto)

---

*Documentação gerada para revisão por outro agente. Sugestões de melhoria são bem-vindas.*