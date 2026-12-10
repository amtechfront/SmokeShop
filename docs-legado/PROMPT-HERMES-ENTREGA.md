# Prompt para o Hermes: dados de entrega no checkout e 3 correções de pedido

Você vai aplicar no projeto SmokeShop (Next.js, Turso, Mercado Pago) o conteúdo da pasta `src/` deste pacote (`SmokeShop-entrega-checkout.zip`). Aplique só o que está descrito aqui. Não mexa em preço, frete, cupom (regras), painel admin, `src/data`, `mercadopago.ts` nem `webhook/route.ts`.

## O que isso resolve
1. **O checkout agora pede os dados do cliente** antes de pagar: nome, WhatsApp, e-mail, CEP, rua, número, complemento (opcional), bairro, cidade e estado. Os dados são validados no navegador e de novo no servidor, e ficam salvos no pedido (`customer_name`, `customer_phone`, `customer_email`, `shipping_address`). O painel admin já mostra esses campos, então não precisa mudar nada lá.
2. **Aplicar cupom criava um pedido de verdade.** O botão chamava `/api/checkout`, que (desde a correção anterior) cria o pedido e abre o pagamento. Agora o cupom usa uma rota própria, `/api/cupom`, que só confere o cupom.
3. **Defeito antigo em `applyOrderStatus`: a auditoria era gravada dentro da transação.** Isso dá `SQLITE_BUSY` (banco travado), desfaz a mudança de status e, por consequência, podia impedir o webhook de confirmar pagamentos. A auditoria agora é gravada depois do commit e não derruba a operação se falhar. O mesmo foi feito no registro de uso de cupom em `createOrder`.
4. **Defeito antigo: cancelar pedido que nunca foi pago devolvia estoque que nunca saiu.** Cada pedido recusado ou cancelado inflava o estoque. Agora só devolve se o pedido tinha baixado estoque (`stock_applied = 1`).

## Passo 1: aplicar os arquivos
Copie para o projeto, respeitando as pastas:
- Novos: `src/lib/customer.ts`, `src/app/api/cupom/route.ts`, `src/lib/__tests__/customer.test.ts`, `src/lib/__tests__/orders-status.test.ts`
- Alterados: `src/app/checkout/page.tsx`, `src/app/api/checkout/route.ts`, `src/lib/orders.ts`

**Antes de sobrescrever `orders.ts` e `api/checkout/route.ts`**, compare com a sua versão (`git diff --no-index`). Se tiver diferença além das descritas abaixo, faça a mescla à mão em vez de sobrescrever.
- `orders.ts`: só 3 mudanças. (a) em `createOrder`, o `logAudit` do cupom fica depois do `tx.commit()`, com `.catch(() => undefined)`; (b) em `applyOrderStatus`, o `logAudit` fica depois do `tx.commit()`, com `.catch(() => undefined)`; (c) a devolução de estoque só acontece com `const mustRestore = shouldRestore && applied && !restored`, e o `stock_restored = 1` também só com `mustRestore`.
- `api/checkout/route.ts`: além do que já está aí (pedido criado antes da preferência, `getMercadoPagoClient()`), entram a leitura e validação de `body.customer` (resposta 400 com `fields`), o `cep` vindo do cliente e os campos `customerName`, `customerPhone`, `customerEmail` e `shippingAddress` no `createOrder`. Mantenha o `getMercadoPagoClient()` que você já usa.

## Passo 2: conferir
Rode e me diga o resultado de cada um:
1. `npx tsc --noEmit` (sem erros)
2. `npm run lint` (0 erros)
3. `npm test` (25 testes passando; os 4 de `orders-status.test.ts` usam um banco temporário e não mexem no seu)
4. `grep -rn "api/checkout" src/app/checkout/page.tsx` deve mostrar o `/api/checkout` só dentro de `handleCheckout`; o cupom usa `/api/cupom`.

## O que NÃO fazer
- Não pedir senha nem criar login de cliente.
- Não registrar nome, e-mail, telefone ou endereço em `console.log` nem no log de segurança.
- Não gravar os dados do cliente em `localStorage` (a tela guarda o que foi digitado só em `sessionStorage`, da aba atual).
- Não mexer na rota `pedido-whatsapp` (o pedido pelo WhatsApp continua como está).

## Teste depois do deploy
1. Na janela anônima, adicione um produto, vá em `/checkout`, deixe tudo em branco e clique em pagar. Deve aparecer erro em cada campo e o foco ir para o primeiro.
2. Aplique um cupom válido. Confira no admin que **nenhum pedido novo** apareceu só por aplicar o cupom.
3. Preencha tudo e pague com o cartão de teste `APRO` (conta de teste do Mercado Pago). O pedido deve aparecer no admin com nome, WhatsApp, e-mail e endereço, virar "pagamento confirmado" e baixar o estoque uma vez.
4. Repita com o titular `OTHE` (recusado). O pedido deve ficar cancelado e o estoque do produto **não pode subir**.
