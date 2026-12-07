# Prompt para o Hermes: correção do pagamento pelo Mercado Pago

Você vai aplicar uma correção pequena no projeto SmokeShop (Next.js, banco Turso, Mercado Pago Checkout Pro). A correção está no arquivo `SmokeShop-fix-mercadopago.zip`. Aplique só o que está descrito aqui. Não mexa em preço, no painel admin, na pasta `src/data` nem em nenhum outro arquivo.

## Antes de começar
O zip foi feito em cima do projeto que já tem o pacote retrô anterior (`SmokeShop-patch-hermes.zip`). Confirme que `src/lib/orders.ts` exporta `createOrder`, `resolveLines` e `applyOrderStatus`. Se `applyOrderStatus` não existir, pare e me avise antes de continuar.

## Passo 1: copiar os 2 arquivos
Descompacte o zip e copie por cima, sobrescrevendo:
- `src/app/api/checkout/route.ts`
- `src/app/confirmacao/page.tsx`

## Passo 2: o que cada arquivo corrige (confira que ficou assim)

**`src/app/api/checkout/route.ts`**
1. O pagamento pelo Mercado Pago nunca criava o pedido na loja. O `external_reference` era `smokeshop_<data>`, que não existe no banco, então o webhook não achava o pedido: não confirmava o pagamento nem baixava o estoque. Agora a rota chama `createOrder` (canal `mercadopago`, com cupom e frete no total) antes de criar a preferência, e usa `smokeshop_<id do pedido>` como `external_reference`. A resposta passa a trazer também `orderId`.
2. Se criar a preferência falhar, o pedido é cancelado com `applyOrderStatus(id, "cancelado")`, para não sobrar pedido fantasma aguardando pagamento.
3. As `back_urls` e a `notification_url` usam `NEXT_PUBLIC_BASE_URL`, e se ela estiver vazia usam o endereço do próprio site (`new URL(req.url).origin`). Sem isso o Mercado Pago recusa criar o pagamento.

**`src/app/confirmacao/page.tsx`**
1. Passa a ler `status`/`collection_status` e `external_reference` que o Mercado Pago devolve na volta.
2. Mostra uma tela para cada caso: pagamento aprovado, em análise (pendente) e não concluído (falha). O fluxo antigo do WhatsApp continua igual quando não vem `status`.
3. Em caso de falha, NÃO esvazia a sacola e mostra os botões "Tentar pagar de novo" e "Voltar para a sacola".

## Passo 3: conferir
Rode e me diga o resultado de cada um:
1. `npx tsc --noEmit` (sem erros)
2. `npm run lint` (0 erros; os avisos antigos podem continuar)
3. `npm test` (16 testes passando)

Depois confirme no código que:
- existe uma única chamada `createOrder` em `api/checkout/route.ts`, antes de `preference.create`;
- `grep -rn "Date.now()" src/app/api/checkout/route.ts` não mostra mais o `external_reference`;
- o `webhook/route.ts` continua tirando o prefixo `smokeshop_` e usando `applyOrderStatus` (não o `setOrderStatus`). Não precisa alterar, só confirmar.

## O que NÃO fazer
- Não mexer no `webhook/route.ts`, no `orders.ts` nem no `mercadopago.ts`.
- Não trocar o cálculo de preço, cupom ou frete.
- Não colocar token, chave ou segredo no código. Tudo vem de variável de ambiente.

## Variáveis na Vercel (só conferir, eu faço no painel)
`MERCADOPAGO_ACCESS_TOKEN` (token de teste), `MERCADOPAGO_WEBHOOK_SECRET`, `NEXT_PUBLIC_BASE_URL` (com `https://`, sem barra no final), `DATABASE_URL` (Turso, `libsql://...`) e `DATABASE_AUTH_TOKEN`. Depois de mudar qualquer `NEXT_PUBLIC_*`, é preciso um novo deploy.

## Como testar depois do deploy
Janela anônima, sem login no Mercado Pago, compra com o cartão de teste Mastercard `5480 8328 0103 3311`, código `123`, validade `11/30`, titular `APRO`, CPF `12345678909`. O esperado é: o pedido aparece no admin como "aguardando pagamento", vira "pagamento confirmado" em alguns segundos e o estoque do produto cai uma vez. Se algo falhar, copie o texto da linha "Erro ao criar checkout Mercado Pago" dos Logs da Vercel e me envie junto com o resultado dos passos acima.
