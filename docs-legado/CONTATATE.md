# CONTATATE.md — Dados de Teste e Contato

Este arquivo contém dados públicos de teste do Mercado Pago Sandbox e o fluxo para simular compras no SmokeShop.

---

## 1. Credenciais de Teste (Sandbox)

Essas credenciais são **de teste** e não funcionam em produção. Configure nas Environment Variables da Vercel para testar:

```
MERCADOPAGO_ACCESS_TOKEN=APP_USR-..._sandbox    (obter no painel Mercado Pago > Credenciais > Sandbox)
MERCADOPAGO_WEBHOOK_SECRET=seu_secret_de_teste   (configurar em Mercado Pago > Webhooks > Sandbox)
```

**Não insira credenciais reais aqui.** Este arquivo é apenas um guia de onde preencher.

---

## 2. Cartões de Teste do Mercado Pago (Sandbox)

Estes cartões são documentados publicamente pelo Mercado Pago para ambiente de teste:

| Cartão | Número | CVV | Data de Vencimento | Nome do Titular | Documento | Resultado |
|--------|--------|-----|-------------------|-----------------|-----------|-----------|
| Aprovado | 5031 4332 1544 2053 | 123 | 11/25 | APRO | 12345678909 | Pagamento aprovado |
| Recusado | 5031 7567 4749 1838 | 123 | 11/25 | FUND | 12345678909 | Saldo insuficiente |
| Chamar banco | 5031 0567 4549 2304 | 123 | 11/25 | CALL | 12345678909 | Entre em contato com o banco |
| Outros dados | 5031 1234 1234 1234 | 123 | 11/25 | DATA | 12345678909 | Outro erro |

---

## 3. Fluxo de Teste de Compra

### Passo a passo no site:

1. **Acesse o site:** `https://amtech-smoke-shop.vercel.app/`
2. **Navegue pelos produtos** em `/produtos`
3. **Adicione um produto ao carrinho** (clique em "Colocar na sacola")
4. **Vá ao carrinho** (`/carrinho`)
5. **Clique em "Finalizar compra"** ou "Checkout"
6. **Preencha os dados de entrega** (CEP, nome, endereço, telefone)
7. **Escolha "Mercado Pago"** como forma de pagamento
8. **Clique em "Pagar com Mercado Pago"**
9. **Na tela do Mercado Pago Sandbox:**
   - Use um dos cartões de teste acima
   - Confirme o pagamento
10. **Verifique o redirecionamento** para `/confirmacao`
11. **Verifique se o status do pedido** mostra "Pagamento aprovado" ou equivalente

### Endpoints da API para testar diretamente:

```
GET  https://amtech-smoke-shop.vercel.app/api/frete?cep=01001000
# Retorna valor do frete (apenas CEP, sem subtotal do cliente)

POST https://amtech-smoke-shop.vercel.app/api/checkout
# Body: { items: [{ productId, quantity }], customer: {...}, coupon: "..." }
# Cria preferência de pagamento no Mercado Pago

POST https://amtech-smoke-shop.vercel.app/api/webhook
# Recebe notificações do Mercado Pago (assinatura HMAC obrigatória)

GET  https://amtech-smoke-shop.vercel.app/api/pedido/[id]
# Consulta pública do pedido (não expõe dados pessoais)
```

---

## 4. O que verificar após o pagamento

| Item | O que esperar |
|------|---------------|
| Tela de confirmação | Mostra "Pedido registrado" com status do pagamento |
| Email de confirmação | Enviado para o email cadastrado (se configurado no Sandbox) |
| Painel admin | Pedido aparece em `/admin/pedidos` com status atualizado |
| Estoque | Produto tem estoque reduzido após pagamento aprovado |
| Webhook | Mercado Pago recebe 200 OK e não reenvia notificação |

---

## 5. Casos de Teste

| Caso | Cartão | Resultado esperado |
|------|--------|-------------------|
| Pagamento aprovado | 5031 4332 1544 2053 | Pedido aprovado, estoque baixado, confirmação mostrada |
| Pagamento recusado | 5031 7567 4749 1838 | Pedido rejeitado, estoque não alterado |
| Chamar banco | 5031 0567 4549 2304 | Pagamento pendente, aguardar contato |
| Quantidade > 10 | Qualquer | Erro 400: "Quantidade máxima de 10 unidades por item" |

---

## 6. Rate Limite (Vercel + Upstash)

- **Rotas públicas:** 60 req/min por IP
- **Checkout:** 5 req/min por IP
- **Login admin:** 3 req/min por IP

Se exceder, recebe HTTP 429. Aguarde 1 minuto e tente novamente.

---

## 7. Contato

- **Repositório:** github.com/amtechfront/SmokeShop
- **Deploy:** https://amtech-smoke-shop.vercel.app
- **Banco:** Turso (SQLite remoto)
- **Rate Limit:** Upstash Redis

---

> ⚠️ **Nota de segurança:** Este arquivo contém apenas dados públicos de teste. Nunca insira tokens de produção, senhas reais ou chaves de API aqui. Use as Environment Variables da Vercel para credenciais sensíveis.
