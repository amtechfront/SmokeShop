# SmokeShop

**Loja de sedas, filtros e artigos de tabacaria — visual roots, old school e psicodélico.**  
Feito para grandes de 18 anos. ✨

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · SQLite (libSQL) · Mercado Pago

> Os preços e produtos são fictícios. Projeto para estudo — não inclui produtos de tabaco.

---

## 🎨 Visual roots

Tudo aqui tem cara de **cartoon, roots e old school**:  
cores terrosas, bordas grossas, linhas pontilhadas, carimbos postais, sol amarelo brilhando, sombras projetadas e aquele traço à mão que não esconde o traço.  

Sem neon. Sem minimalismo gelado. Aqui é tabacaria de verdade, com cores terrosas e aquele clima de loja antiga de esquina.

---

## 🛒 O que tem na loja

| Recurso | Caminho |
|---------|---------|
| Home, catálogo e vitrine | `/`, `/produtos`, `/produto/[slug]` |
| Monte o seu kit (configurador com frete + pagamento mock) | `/monte-seu-kit` |
| Carrinho e checkout (Mercado Pago Pix/Cartão) | `/carrinho`, `/checkout` |
| Pedido pelo WhatsApp | `/api/pedido-whatsapp` |
| Painel admin (pedidos, produtos, cupons, categorias, vitrine, configurações) | `/admin` |
| Login admin | `/admin/login` |
| Relatório de segurança | `/admin/seguranca` (requer `INCIDENT_VIEWER_SECRET`) |

---

## 🚀 Como rodar

```bash
# 1. Instale as dependências
npm install

# 2. Copie o exemplo de ambiente e preencha os segredos
cp .env.local.example .env.local
# no Windows: copy .env.local.example .env.local

# 3. Rode em desenvolvimento
npm run dev
```

Abra `http://localhost:3000`.

Defina `ADMIN_PASSWORD` (ou `ADMIN_PASSWORD_HASH`) e `ADMIN_SESSION_SECRET` no `.env.local` para ativar o painel administrativo.

---

## 🔒 Segurança

- Senha do admin com scrypt (salt + work factor) — nunca texto claro nem SHA-256 simples
- Cookie de sessão `__Host-admin_session` (HttpOnly, SameSite=Strict, Secure)
- `ADMIN_SESSION_SECRET` obrigatório (32+ caracteres)
- Rate limit em rotas públicas e login:
  - **60 req/min por IP** em rotas públicas
  - **5 req/min por IP** no checkout e pedido-whatsapp
  - **3 req/min por IP** no login admin
  - Ban temporário por bruteforce
  - Prioriza headers injetados por proxy confiável (`x-vercel-ip`, `cf-connecting-ip`, `x-real-ip`)
  - `x-forwarded-for` só é usado como fallback quando não há proxy na frente
- Webhook do Mercado Pago com assinatura obrigatória (assinatura HMAC-SHA256, proteção contra replay de 5 min, idempotência por `mp_payment_id`)
- Todas as queries são parametrizadas (proteção contra SQL injection)
- Código do pedido com alta entropia (10 bytes, ~32^10 combinações)
- Dados pessoais do cliente (nome, endereço, telefone, e-mail) **não são expostos** na consulta pública do pedido (`/api/pedido/[id]`)
- Resposta de erro 500 não expõe detalhes internos (stack trace, caminhos de arquivo)

Veja `SECURITY.md` para o documento completo.

---

## 💳 Mercado Pago

Defina no `.env.local`:

- `MERCADOPAGO_ACCESS_TOKEN` — token de acesso
- `MERCADOPAGO_WEBHOOK_SECRET` — segredo do webhook
- `NEXT_PUBLIC_BASE_URL` — URL pública da loja (ex: `http://localhost:3000`)

## 🔴 Rate Limit (Upstash Redis)

Defina no `.env.local` (obrigatório em produção na Vercel):

- `UPSTASH_REDIS_REST_URL` — URL do Redis Upstash
- `UPSTASH_REDIS_REST_TOKEN` — token de acesso do Upstash

Sem essas variáveis, o rate limit funciona apenas em memória (desenvolvimento local) e não é compartilhado entre instâncias da Vercel.

Rotas da API:

| Rota | Método | O que faz |
|------|--------|-----------|
| `/api/checkout` | POST | Cria preferência de pagamento (itens + frete) |
| `/api/webhook` | POST | Recebe notificações do MP (assinatura obrigatória) |
| `/api/frete` | GET | Calcula frete por CEP (apenas CEP, sem subtotal do cliente) |
| `/api/pedido-whatsapp` | POST | Registra pedido para finalização pelo WhatsApp |
| `/api/honeypot` | GET/POST/PUT/DELETE | Honeypot — loga tentativas e retorna erro |
| `/api/seguranca/export` | GET | Exporta relatório de segurança (JSON/CSV) |

---

## 🗄️ Banco de dados

- Desenvolvimento: SQLite local (`data/smokeshop.db`) via `@libsql/client`
- Produção: Turso (`DATABASE_URL` + `DATABASE_AUTH_TOKEN`)

---

## 🧪 Como testar

```bash
# Instale as dependências
npm install

# Build de produção (compila OK)
npm run build

# Lint
npm run lint

# Testes (Vitest)
npm run test

# Verificar dependências vulneráveis
npm audit
```

Primeira inicialização: `src/lib/db.ts` cria tabelas e roda o seed se `products` estiver vazio. Banco salvo em `data/smokeshop.db` (gitignorado).

Definir `.env.local` com `NEXT_PUBLIC_BASE_URL`, `ADMIN_PASSWORD` (ou `ADMIN_PASSWORD_HASH`), `ADMIN_SESSION_SECRET`, `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET`, `DATABASE_URL`.

---

## 📄 Documentação para agente (Claude)

`DOCUMENTACAO_SISTEMA.md` contém especificações técnicas detalhadas do estado atual do código (estrutura de pastas, schema do banco, rotas públicas e admin, API, autenticação admin com scrypt, pedidos e estoque, segurança, componentes, tipos, dados/seed, testes Vitest, SEO/PWA e comandos de build/test). Destinado a ser lido por outro agente que precise entender ou modificar o sistema.

---

## 📋 Checklist rápido

- [ ] Variáveis de ambiente configuradas na Vercel
- [ ] `npx tsc --noEmit` sem erros
- [ ] `npm run lint` sem erros
- [ ] `npm test` passando
- [ ] `npm run build` compilado
- [ ] Commit e push para `origin/main`
- [ ] Deploy automático na Vercel concluído
- [ ] Teste de compra com cartão de teste ou real concluído

---

## ⚠️ Aviso importante

No Brasil, a venda e a propaganda de produtos de tabaco pela internet são proibidas (Lei 9.294/96 e RDC 840/2023 da Anvisa). Este projeto é **só para estudo** e não inclui produtos de tabaco. Antes de colocar uma loja assim no ar, confirme com um advogado ou contador o que pode ser vendido e anunciado.

---
