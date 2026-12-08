# SmokeShop

**Loja de sedas, filtros e artigos de tabacaria — visual roots, old school e psicodélico.**

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · SQLite (libSQL) · Mercado Pago

> Os preços e produtos são fictícios. Projeto para estudo — não inclui produtos de tabaco.

---

## 🎨 Visual roots

Tudo aqui tem cara de **cartoon, roots e old school**:  
cores terrosas, bordas grossas, linhas pontilhadas, carimbos postais, sol amarelo brilhando, sombras projetadas e aquele traço à mão que não esconde o traço.  

Sem neon. Sem minimalismo gelado. Aqui é tabacaria de verdade, com cores terrosas e aquele clima de loja antiga de esquina.

> Se não tem 18 anos, não entra. O sistema fecha com AgeGate antes de mostrar qualquer produto.

---

## O que tem na loja

| Recurso | Caminho |
|---------|---------|
| Home, catálogo e vitrine | /, /produtos, /produto/[slug] |
| Monte o seu kit (configurador com frete + pagamento mock) | /monte-seu-kit |
| Carrinho e checkout (Mercado Pago Pix/Cartão) | /carrinho, /checkout |
| Pedido pelo WhatsApp | /api/pedido-whatsapp |
| Painel admin (pedidos, produtos, cupons, categorias, vitrine, configurações) | /admin |
| Login admin | /admin/login |

---

## Como rodar

```bash
# 1. Instale as dependências
npm install

# 2. Copie o exemplo de ambiente e preencha os segredos
cp .env.local.example .env.local
# no Windows: copy .env.local.example .env.local

# 3. Rode em desenvolvimento
npm run dev
```

Abra http://localhost:3000.

Defina ADMIN_PASSWORD no .env.local para ativar o painel administrativo.

---

## Estrutura rápida (onde mexer)

```
src/
├── lib/
│   ├── brand.ts              # Nome da loja
│   ├── whatsapp.ts           # Número do WhatsApp flutuante
│   ├── catalog.ts            # Catálogo de produtos (getProducts)
│   ├── frete.ts              # Cálculo de frete por CEP
│   ├── site-settings.ts      # Configurações da loja + KitConfig (banco)
│   ├── auth.ts               # Auth admin (scrypt, cookie __Host-admin_session)
│   ├── orders.ts             # Pedidos, estoque, geração de código
│   └── mp-signature.ts       # Assinatura do webhook Mercado Pago
├── components/
│   ├── KitBuilderClient.tsx      # Etapas do kit (base, utensílios, acessórios)
│   ├── KitProgressBar.tsx        # Barra de progresso + marcos de desconto
│   ├── KitCheckout.tsx           # Fechamento: frete + Pix/Cartão simulado
│   ├── KitBuilderContainer.tsx   # Liga o kit ao carrinho (useCart)
│   ├── AdminKitConfigCard.tsx    # Formulário de configuração do kit
│   ├── AdminKitConfigForm.tsx    # Wrapper client da ação de salvar kit
│   ├── Header.tsx                # Link "Monte seu kit" na navegação
│   └── ...
├── app/
│   ├── monte-seu-kit/
│   │   └── page.tsx              # Página do configurador de kit
│   └── admin/(painel)/
│       ├── dashboard/page.tsx    # Visão geral da loja
│       ├── vitrine/page.tsx      # Aparência + configurações do kit
│       ├── produtos/page.tsx     # Gerenciar produtos
│       ├── pedidos/              # Pedidos e status
│       ├── cupons/page.tsx       # Cupons de desconto
│       ├── categorias/page.tsx   # Categorias
│       └── configuracoes/page.tsx
└── types/
    └── kit-builder.ts            # Tipos: KitConfig, DEFAULT_KIT_CONFIG, evaluateKitProgress
```

---

## Monte o seu kit (/monte-seu-kit)

Configurador de kit com 3 etapas (Base → Utensílios → Acessórios), barra de progresso, marcos de desconto e fechamento:

- **Marco 1 (Kit Iniciante):** 3 itens + subtotal mínimo R$ 45,00 → 5% de desconto
- **Marco 2 (Kit Completo):** subtotal mínimo R$ 85,00 → 8% de desconto + 1 Seda King Size ou Piteira de Brinde
- **Marco 3 (Sessão Fechada):** subtotal mínimo R$ 140,00 → 10% de desconto + brinde + Frete Grátis no Estado

No fechamento (KitCheckout):
- Cálculo de frete por CEP (região, valor, prazo)
- Frete zera quando Marco 3 está ativo e o destino é do estado da loja
- Seleção de pagamento Pix ou Cartão **em modo simulado** (pré-integração Mercado Pago — gera protocolo local, sem chamada à API real. Pronto para plugar a API depois.)

A configuração é persistida em site_settings (chave kit_config) e editável no painel em /admin/vitrine, com log de auditoria. Fallback para DEFAULT_KIT_CONFIG quando não houver valor salvo.

O link "Monte seu kit" fica visível no Header.

---

## Segurança

- Senha do admin com scrypt (salt + work factor) — nunca texto claro nem SHA-256 simples
- Cookie de sessão __Host-admin_session (HttpOnly, SameSite=Strict, Secure)
- ADMIN_SESSION_SECRET obrigatório (32+ caracteres)
- Rate limit em rotas públicas e login (10 req/min por IP, ban temporário por bruteforce)
  - Prioriza headers injetados por proxy confiável (x-vercel-ip, cf-connecting-ip, x-real-ip)
  - x-forwarded-for só é usado como fallback quando não há proxy na frente — evitando bypass por IP spoofável
- Webhook do Mercado Pago retorna erro genérico quando MERCADOPAGO_WEBHOOK_SECRET não está configurado (não vaza motivo interno)
- Headers HTTP: CSP, X-Frame-Options: DENY, X-Content-Type-Options: nosniff, Referrer-Policy, Permissions-Policy
- Webhook do Mercado Pago com assinatura obrigatória, proteção contra replay (5 min) e idempotência por mp_payment_id
- Todas as queries são parametrizadas (proteção contra SQL injection)

Veja SECURITY.md para o documento completo.

---

## Mercado Pago

Defina no .env.local:

- MERCADOPAGO_ACCESS_TOKEN — token de acesso
- MERCADOPAGO_WEBHOOK_SECRET — segredo do webhook
- NEXT_PUBLIC_BASE_URL — URL pública da loja (ex: http://localhost:3000)

Rotas da API:

| Rota | Método | O que faz |
|------|--------|-----------|
| /api/checkout | POST | Cria preferência de pagamento (itens + frete) |
| /api/webhook | POST | Recebe notificações do MP (assinatura obrigatória) |
| /api/frete | GET | Calcula frete por CEP e subtotal |
| /api/pedido-whatsapp | POST | Registra pedido para finalização pelo WhatsApp |
| /api/honeypot | GET/POST/PUT/DELETE | Honeypot — loga tentativas e retorna erro |

---

## Banco de dados

- Desenvolvimento: SQLite local (data/smokeshop.db) via @libsql/client
- Produção: Turso (DATABASE_URL + DATABASE_AUTH_TOKEN)

---

## Documentação para agente (Claude)

`DOCUMENTACAO_CLAUDE.md` contém especificações técnicas detalhadas do estado atual do código (estrutura de pastas, schema do banco, rotas públicas e admin, API, autenticação admin com scrypt, pedidos e estoque, segurança, componentes, tipos, dados/seed, testes Vitest, SEO/PWA e comandos de build/test). Destinado a ser lido por outro agente que precise entender ou modificar o sistema.

---

## Relatório — Animação de interação no Hero (hover no SVG)

**O que mudou:** o SVG principal do Hero (`src/components/Hero.tsx`) agora reage ao passar o mouse por cima.

**Arquivos alterados:**

| Arquivo | Mudança |
|---------|---------|
| `src/components/Hero.tsx` | Adicionada a classe `hero-svg` ao `<svg>` principal do Hero (`viewBox="0 0 400 400"`). |
| `src/app/globals.css` | Novo bloco CSS de interação hover no Hero: |

**Comportamento da animação:**

- `.hero-svg:hover` escala o SVG para 1.05× com transição suave de 0.5s (`cubic-bezier(0.25, 1, 0.5, 1)`).
- `.hero-svg:hover .spin` acelera a rotação dos círculos concêntricos (de 50s para 8s por volta).
- `@keyframes heroPulse` faz o brilho pulsar (brightness 1 → 1.25 → 1) em loop de 3s durante o hover.

**Verificação:** `npx tsc --noEmit` (0 erros), `npm run lint` (0 erros), `npm test` (16 testes passando), `npm run build` (compilou com sucesso).

---

## Relatório — Página de Relatório de Segurança no Admin

**O que mudou:** nova página `/admin/seguranca` no painel administrativo, com estatísticas e lista de eventos de segurança.

**Arquivos alterados:**

| Arquivo | Mudança |
|---------|---------|
| `src/app/admin/(painel)/seguranca/page.tsx` | Nova página: estatísticas por severidade, eventos por tipo e tabela dos últimos 50 eventos. |
| `src/app/admin/(painel)/layout.tsx` | Link "Segurança" adicionado ao menu do painel. |
| `src/app/globals.css` | Classes `.badge-low`, `.badge-medium`, `.badge-high`, `.badge-critical` para cores de severidade. |

**Comportamento da página:**

- Cards resumo com total de eventos e contagem por severidade (baixo/médio/alto/crítico).
- Lista de eventos por tipo com contagem.
- Tabela dos últimos eventos com data, tipo, severidade (badge colorido), caminho e descrição.
- Link "Voltar ao painel" para retornar ao `/admin`.

**Dados:** usa `getSecurityStats()` e `getSecurityEvents()` de `src/lib/security-log.ts`, que lêem de `data/security-incidents.json` (arquivo de incidentes de segurança).

**Verificação:** `npx tsc --noEmit` (0 erros), `npm run lint` (0 erros), `npm test` (16 testes passando), `npm run build` (compilou com sucesso).

---

## Relatório — Protecao da pagina de seguranca e entropia do codigo do pedido

**O que mudou:** dois ajustes de seguranca:

1. `/admin/seguranca` agora exige `requireIncidentAuth()` antes de renderizar estatísticas e eventos de segurança, bloqueando acesso não autenticado.
2. O código do pedido (`order_id`) gerado em `createOrder` passou de 6 para 8 bytes de entropia (`randomBytes(8)`), reduzindo chance de colisão/enumeração sob concorrência.

**Arquivos alterados:**

| Arquivo | Mudança |
|---------|---------|
| `src/app/admin/(painel)/seguranca/page.tsx` | Adicionado `await requireIncidentAuth()` no topo da página, antes de `getSecurityStats()` e `getSecurityEvents()`. |
| `src/lib/orders.ts` | `newCode()` usa `randomBytes(8)` em vez de `randomBytes(6)`. |

**Comportamento:**

- Sem cookie válido de sessão de incidente (`__Host-incident_session`, HMAC SHA256), o usuário é redirecionado para `/admin/incidentes/login` antes de qualquer dado ser carregado.
- O aumento de entropia mantém o mesmo alfabeto (sem caracteres ambíguos) e o retry de 5 tentativas em caso de `UNIQUE` já existente.

**Verificação:** `npm test` (16 testes passando), `npm run lint` (0 erros), `npm run build` (compilou com sucesso), commit `0a6bc6b` pushado para `main`.

---

## Relatório — Hardening de segurança e desempenho (admin + pedidos)

**O que mudou:** correção de integridade de autenticação, fortalecimento do CSP, mais entropia no código do pedido e menos consultas ao banco na criação de pedidos.

**Arquivos alterados:**

| Arquivo | Mudança |
|---------|---------|
| `src/lib/auth.ts` | `adminEnabled()` agora reconhece `ADMIN_PASSWORD_HASH` (scrypt) além de `ADMIN_PASSWORD`. Antes, apenas `ADMIN_PASSWORD` ativava o painel, deixando a autenticação segura inoperante. |
| `next.config.ts` | `unsafe-eval` removido do `script-src` do CSP em produção (mantido apenas em desenvolvimento com Turbopack, onde é exigido). |
| `src/app/api/checkout/route.ts` | `external_reference` do Mercado Pago usa `randomBytes()` em vez de `Date.now()`, evitando correlação temporal de pedidos. |
| `src/lib/orders.ts` | Código do pedido passou de 8 para 10 bytes de entropia (`randomBytes(10)`). Validação de estoque em `createOrder` agora usa uma única consulta `WHERE id IN (...)` em vez de um `SELECT` por item (elimina loop N+1). |

**Comportamento:**

- Com `ADMIN_PASSWORD_HASH` definido, o login admin funciona normalmente (antes era bloqueado: `adminEnabled()` retornava `false`).
- O CSP de produção não permite mais `unsafe-eval`, reduzindo a superfície de XSS.
- O código do pedido tem agora ~32^10 combinações (~1.1e15), muito acima dos ~1.07e9 anteriores.
- Criação de pedidos faz 1 consulta de estoque em vez de N (uma por item).

**Verificação:** `npm test` (16 testes passando), `npm run lint` (0 erros), `npm run build` (compilou com TypeScript OK).

---

## Relatório — Rate limit persistente (anti-bruteforce sobrevive a reinício)

**O que mudou:** o rate limit de rotas públicas e login não usa mais um `Map` apenas em memória. Agora mantém um cache em memória (leitura rápida) **sincronizado com um arquivo JSON persistente** (`data/rate-limit.json`), de forma que um reinício do servidor não zera os contadores nem os bans de IP.

**Arquivos alterados:**

| Arquivo | Mudança |
|---------|---------|
| `src/lib/rate-limit-store.ts` | Novo módulo: leitura/escrita síncrona de contadores de rate limit em `data/rate-limit.json`, com limpeza de entradas expiradas. |
| `src/lib/rate-limit.ts` | Carrega contadores do disco no início do processo; persiste cada atualização (`setStoreEntry`) no arquivo; limpa expirados do disco no interval periódico. API mantida síncrona (mesma assinatura), todos os chamadores continuam funcionando sem mudança. |

**Comportamento:**

- Antes: reiniciar o servidor zerava todos os contadores de requisição e bans de IP, liberando bruteforce imediatamente após o restart (achado Medium do pentest).
- Depois: contadores e bans sobrevivem a reinício porque são gravados em `data/rate-limit.json` a cada operação. O bans de IP já persistiam via `src/lib/ip-ban.ts`; agora o rate limit também persiste.

**Verificação:** `npm test` (16 testes passando), `npm run lint` (0 erros), `npm run build` (compilou com TypeScript OK).

---

## Relatório — Limpeza de código morto e avisos do linter

**O que mudou:** remoção de imports não usados, variáveis e funções mortas, e parâmetros órfãos em 9 arquivos, reduzindo os avisos do ESLint de 27 para 1 (um único aviso opcional de `` → `<Image />` em `ProductPreview.tsx`, intencionalmente mantido para não alterar o layout).

**Arquivos alterados:**

| Arquivo | Mudança |
|---------|---------|
| `src/app/admin/(painel)/configuracoes/page.tsx` | Removeu `formatBRL` não usado. |
| `src/app/admin/(painel)/pedidos/page.tsx` | Removeu `formatDateTime` e `CHANNEL_LABEL` não usados. |
| `src/app/admin/(painel)/produtos/page.tsx` | Removeu `redirect` não usado, `isEdit` morto, e 4 Server Actions locais duplicadas (as actions reais vêm de `@/app/admin/actions`). |
| `src/app/admin/(painel)/vitrine/page.tsx` | Removeu `saveKitConfigJsonAction` e `KitConfig` não usados. |
| `src/app/admin/honeypot/page.tsx` | Removeu `redirect` não usado. |
| `src/components/KitBuilderClient.tsx` | Removeu função `getCategoryTint` morta e variável `stepKind` não usada. |
| `src/components/KitBuilderContainer.tsx` | Removeu `KitConfig` não usado (restaurado pois é usado no tipo) e função `toKitCatalogProduct` morta. |
| `src/components/KitBuilderTest.tsx` | Removeu `Link`, `useCart`, `useState`, `step`, `setStep`, `addItem` não usados; simplificou componente de teste. |
| `src/lib/orders.ts` | Removeu parâmetros `ip` órfãos de `getOrders` e `getOrder`. |
| `src/lib/security-log.ts` | Removeu variável `err` não usada no `catch`. |

**Verificação:** `npm test` (16 testes passando), `npm run lint` (0 erros, 1 warning opcional), `npm run build` (compilou com TypeScript OK).

---

## Relatório de segurança / pentest (rotas públicas)

`PENTEST-RELATORIO.md` contém a análise de segurança estática das rotas públicas expostas do SmokeShop: `robots.txt`, sitemap, rotas de API pública (`/api/checkout`, `/api/frete`, `/api/pedido-whatsapp`, `/api/webhook`, `/api/honeypot`), área administrativa e pontos de atenção de baixo risco. Conclusão: não foram encontradas vulnerabilidades críticas nas rotas públicas; o `robots.txt` não expõe informações sensíveis.

---

## Aviso importante

No Brasil, a venda e a propaganda de produtos de tabaco pela internet são proibidas (Lei 9.294/96 e RDC 840/2023 da Anvisa). Este projeto é **só para estudo** e não inclui produtos de tabaco. Antes de colocar uma loja assim no ar, confirme com um advogado ou contador o que pode ser vendido e anunciado.

---

