# SECURITY.md — SmokeShop

## Visão geral

Este documento descreve a arquitetura de segurança do **SmokeShop**, loja virtual de produtos para tabacaria (sedas, piteiras, dichavadores, isqueiros, cinzeiros e acessórios) com pagamento via Mercado Pago e painel administrativo para gestão de pedidos e produtos.

**Stack:** Next.js 16.4.6, React 19.3, TypeScript, Tailwind 4, SQLite local (@libsql/client), Mercado Pago SDK.

**Nível alvo:** criptografia / segurança de alto padrão, adaptado para uma loja virtual de pequeno porte.

---

## Correções recentes de segurança (sessão atual)

- **Checkout:** resposta de erro 500 não expõe mais `details`, `causes`, `status` ou `message` internos ao cliente. Retorna apenas mensagem genérica: `"Não foi possível iniciar o pagamento."`.
- **Checkout:** `console.error` não loga mais PII (nome, email, whatsapp, cep completo, valores monetários, external_reference) nos logs do servidor.
- **Página de confirmação:** normalização de parâmetros duplicados (`status` e `external_reference` duplicados pelo Mercado Pago) para evitar que a tela caia no fluxo WhatsApp quando o pagamento está aprovado.
- **Botão "Continuar comprando":** agora redireciona para `/produtos` em vez de apenas fechar o modal (evita que o usuário fique preso na página do produto após adicionar à sacola).
- **Mapa do Brasil:** altura da seção igual ao hero (`calc(100svh-7.5rem)`), `overflow-hidden` na section e painel, SVG com `max-h-full` e `preserveAspectRatio="xMidYMid meet"` para evitar corte e rolagem interna.

---

## Arquitetura de segurança

### Camada 1 — Cabeçalhos HTTP (`next.config.ts`)

Todos os cabeçalhos de segurança estão configurados globalmente:

| Cabeçalho | Valor | Protege contra |
|-----------|-------|----------------|
| `Content-Security-Policy` | `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https://*.mercadopago.com https://*.mercadolibre.com; connect-src 'self' https://api.mercadopago.com https://*.mercadopago.com; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self';` (produção) | XSS, injeção de recursos, clickjacking via frame |
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; ...` (dev com Turbopack) | XSS (dev apenas) |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` (produção) | Força HTTPS, downgrade attacks |
| `X-Content-Type-Options` | `nosniff` | MIME-sniffing |
| `X-Frame-Options` | `DENY` | Clickjacking |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Vazamento de referrer |
| `Permissions-Policy` | `geolocation=(), microphone=(), camera=(), payment=()` | Acesso a APIs do navegador |

Rotas de `/api/*` recebem `Cache-Control: no-store, no-cache, must-revalidate, proxy-revalidate` e `Pragma: no-cache`.

---

### Camada 2 — Autenticação do administrador (`src/lib/auth.ts`)

- **Armazenamento de senha:** `scrypt` (nativo do Node.js) com salt aleatório de 16 bytes e chave derivada de 64 bytes. Formato no `.env.local`: `ADMIN_PASSWORD_HASH=scrypt:...`. Não armazena senha em texto claro nem SHA-256 simples.
- **Comparação:** `timingSafeEqual` para evitar ataque de timing.
- **Sessão:** Cookie `__Host-admin_session` (prefixo `__Host-` impede envio por subdomínios), `HttpOnly`, `SameSite=Strict`, `Secure=true`, expiração 10 horas, assinado com HMAC-SHA256 usando `ADMIN_SESSION_SECRET` (obrigatório, 32+ caracteres, **apenas este nome é aceito**; aliases como `SESSION_SECRET` / `JWT_SECRET` foram removidos).
- **Controle de acesso:** `requireAdmin()` protege todas as Server Actions do admin e o layout do painel (`src/app/admin/(painel)/layout.tsx`).
- **Fail fast:** Se `ADMIN_SESSION_SECRET` não estiver definido ou tiver menos de 32 caracteres, o servidor lança erro na inicialização em vez de falhar silenciosamente em runtime.

---

### Camada 3 — Webhook do Mercado Pago (`src/app/api/webhook/route.ts`)

- **Assinatura obrigatória:** Se `MERCADOPAGO_WEBHOOK_SECRET` não estiver definido, o webhook retorna **500** e não processa nada.
- **Validação:** HMAC-SHA256 com `timingSafeEqual` sobre `x-signature`, `x-request-id` e `data.id`.
- **Não confia no corpo:** Após validar a assinatura, consulta o pagamento diretamente na API do Mercado Pago (`new Payment(client).get({ id: dataId })`) e atualiza o pedido apenas com o status retornado pelo MP.
- **Idempotência:** O pedido é gravado antes do redirecionamento; o webhook apenas atualiza status. `mp_payment_id` evita processamento duplicado.
- **Resposta sempre 200 OK:** Mesmo em erro interno, o webhook retorna `200 OK` para evitar que o Mercado Pago marque o webhook como falho e pare de entregar notificações. O erro é logado e o pedido pode ser recuperado por retry manual ou pelo painel admin.

---

### Camada 4 — Banco de dados (`src/lib/db.ts`)

- **Desenvolvimento:** SQLite local (`data/smokeshop.db`) via `@libsql/client`.
- **Produção:** Turso (`DATABASE_URL` + `DATABASE_AUTH_TOKEN`) com conexão TLS.
- **Queries:** Todas parametrizadas (args bind), sem concatenação de strings SQL → proteção contra SQL injection.
- **Schema:** `products`, `orders`, `order_items` com chaves estrangeiras e índices.
- **Seed:** Popula automaticamente se o banco estiver vazio.

---

### Camada 5 — Checkout e pedidos (`src/app/api/checkout/route.ts`, `src/lib/orders.ts`, `src/lib/customer.ts`, `src/app/api/cupom/route.ts`, `src/app/api/pedido-whatsapp/route.ts`)

- **Preço e estoque:** Vêm sempre do banco; o cliente envia apenas `productId` e `quantity`. O servidor valida estoque real e limites (quantidade 1–20).
- **Validação de entrada em todas as rotas de API:** `checkout`, `cupom` e `pedido-whatsapp` validam que `items` é um array não-vazio com no máximo 30 itens antes de processar. `resolveLines` valida `productId` com regex `^[A-Za-z0-9_-]{4,64}$` e `quantity` como inteiro 1–20.
- **Transações:** Criação de pedido e baixa de estoque em transação ACID.
- **Código do pedido:** `randomBytes(10)` com alfabeto sem caracteres ambíguos, com retry em caso de colisão. ~32^10 (~1.1e15 combinações) reduz risco de enumeração/IDOR.
- **Fluxo Mercado Pago:** O pedido é criado via `createOrder` (canal `mercadopago`, com cupom e frete no total) **antes** de criar a preferência MP; o `external_reference` é `smokeshop_<orderId>`; se a preferência falhar, o pedido é cancelado com `applyOrderStatus(id, "cancelado")` para não sobrar pedido fantasma; a resposta retorna `orderId`. As `back_urls` e `notification_url` usam `NEXT_PUBLIC_BASE_URL` com fallback para `new URL(req.url).origin`.
- **Dados do cliente:** O checkout coleta nome, WhatsApp, email, CEP, endereço e os valida no servidor (`cleanCustomer`/`validateCustomer`). A resposta 400 inclui `fields` com os erros por campo. Os dados são salvos no pedido (`customer_name`, `customer_phone`, `customer_email`, `shipping_address`).
- **Rota cupom (`/api/cupom`):** Só confere o cupom e devolve o desconto. Não cria pedido nem abre pagamento (evita pedido fantasma ao aplicar cupom).
- **Log seguro:** O bloco `catch` do checkout loga mensagem, status e causa do erro **sem expor o token de acesso do Mercado Pago**.

---

### Camada 6 — WhatsApp (`src/app/api/pedido-whatsapp/route.ts`)

- Número de contato para finalização de pedido. (Não é segredo crítico, mas recomendado mover para variável de ambiente se o repositório for público.)

---

## Variáveis de ambiente necessárias (`.env.local`)

```env
# Obrigatório — hash gerado com scrypt
ADMIN_PASSWORD_HASH=scrypt...
# Obrigatório — segredo independente de 32+ caracteres aleatórios
ADMIN_SESSION_SECRET=uma_string_longa_e_aleatoria
# Obrigatório para webhook do Mercado Pago
MERCADOPAGO_WEBHOOK_SECRET=seu_webhook_secret
# Obrigatório para checkout (token de acesso)
MERCADOPAGO_ACCESS_TOKEN=seu_access_token
# Obrigatório para visualizador de incidentes (aba Segurança no admin)
INCIDENT_VIEWER_SECRET=uma_string_longa_e_aleatoria_de_16_plus_caracteres
# Opcional — URL pública da loja (para back_urls e notificação do MP)
NEXT_PUBLIC_BASE_URL=http://localhost:3000
# Opcional — banco Turso em produção (desenvolvimento usa SQLite local)
DATABASE_URL=
DATABASE_AUTH_TOKEN=
```

### Como gerar o `ADMIN_PASSWORD_HASH`

```bash
node -e "const {scryptSync, randomBytes} = require('node:crypto'); const salt = randomBytes(16); const key = scryptSync('SUA_SENHA_AQUI', salt, 64); console.log('scrypt:' + salt.toString('hex') + ':' + key.toString('hex'));"
```

Copie a saída para `ADMIN_PASSWORD_HASH` no `.env.local`.

---

## Como testar a segurança

1. Configure o `.env.local` com as variáveis acima.
2. Suba o servidor:
   ```bash
   cd C:\Users\Menao\Desktop\Workspace\SmokeShop
   npm run dev
   ```
3. Acesse `http://localhost:3000/admin/login` e faça login com a senha cadastrada.
4. Verifique que tentativas de acesso direto a `/admin/produtos`, `/admin/pedidos` sem sessão redirecionam para `/admin/login`.
5. O build de produção passa sem erros:
   ```bash
   npm run build
   ```
6. Verifique que o checkout não expõe detalhes internos em erro 500 (resposta deve ser apenas `{ "error": "Não foi possível iniciar o pagamento." }`).

---

## Roadmap

| Prioridade | Item | Detalhe |
|------------|------|---------|
| 1 | Rate limiting | Login e rotas públicas (`/api/checkout`, `/api/pedido-whatsapp`, `/api/frete`) já têm limite de IP (10 req/min) com ban temporário por bruteforce. |
| 2 | Banco criptografado em repouso | `data/smokeshop.db` é um arquivo SQLite comum no disco. Em produção, usar Turso com TLS + auth token. |
| 3 | Auditoria | Log de quem alterou status de pedidos/produtos no admin (quando, qual IP, qual ação). |
| 4 | Dependências | Rodar `npm audit` periodicamente e manter `@libsql/client` e `mercadopago` atualizados. |

---