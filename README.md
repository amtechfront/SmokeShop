# SmokeShop

E-commerce de tabacaria (sedas, piteiras, dichavadores, isqueiros, cinzeiros) construído com Next.js 16.4.6, React 19, TypeScript, Tailwind CSS, Turso (SQLite via @libsql/client) e Mercado Pago.

## Stack

- Next.js 16.4.6 (App Router, Turbopack)
- React 19.3
- TypeScript
- Tailwind CSS 4.3.3
- @libsql/client (SQLite/Turso)
- Mercado Pago (pagamentos)
- Vitest (testes)

## Variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha os valores obrigatórios. Nunca commite arquivos `.env`.

## Modos de pagamento (PAYMENT_MODE)

A variável `PAYMENT_MODE` controla como os pedidos são fechados:

| Valor | Comportamento | Variáveis exigidas |
|-------|---------------|-------------------|
| `mercadopago` (padrão) | Checkout pelo Mercado Pago, exatamente como o SmokeShop sempre funcionou. | `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET`, `NEXT_PUBLIC_BASE_URL` |
| `whatsapp` | Checkout cria o pedido sem Mercado Pago e abre o WhatsApp com a mensagem pronta (itens, total, endereço, etc.). | `NEXT_PUBLIC_BASE_URL` + `whatsapp_number` configurado no admin |

Qualquer outro valor (ou ausência da variável) cai em `mercadopago`.

### Quando PAYMENT_MODE=whatsapp

- O checkout exibe o botão "Enviar pedido pelo WhatsApp" em vez de "Pagar com Pix ou cartão".
- O pedido é criado no banco com status `aguardando_confirmacao` e canal `whatsapp`.
- O cliente é redirecionado para `wa.me` com a mensagem pronta.
- As rotas `/api/checkout` e `/api/webhook` devolvem 404 (bloqueadas por middleware).
- Não é necessário definir `MERCADOPAGO_*`.
- Se `whatsapp_number` não estiver configurado no admin, o checkout mostra "Esta loja ainda não está recebendo pedidos".

### Migrando de whatsapp para mercadopago

1. Remova ou defina `PAYMENT_MODE=mercadopago` nas variáveis de ambiente.
2. Defina `MERCADOPAGO_ACCESS_TOKEN` e `MERCADOPAGO_WEBHOOK_SECRET`.
3. Defina `NEXT_PUBLIC_BASE_URL` com o domínio real da loja.
4. Reimplante na Vercel.

Pedidos criados no modo whatsapp permanecem no banco com status `aguardando_confirmacao`. No admin, eles aparecem com a marca "WhatsApp" e podem ser movidos para `pagamento_confirmado` (o estoque baixa pelo mesmo caminho do Mercado Pago).

## Scripts

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — build de produção
- `npm run start` — servidor de produção
- `npm run lint` — linter
- `npm run test` — testes (vitest)

## Banco

O banco é criado automaticamente via migrações em `src/lib/db.ts` na primeira inicialização. O seed popula produtos, categorias e configurações iniciais da loja.
