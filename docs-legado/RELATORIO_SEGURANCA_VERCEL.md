# Relatório de Segurança e Compatibilidade — SmokeShop

## 1. Ações tomadas (todas commitadas na branch main)

### Remoção de segredo versionado
- `CHAVES_INCIDENTES.md` removido do versionamento Git (commit `a789b10`). Continha `INCIDENT_VIEWER_SECRET`, hash scrypt e senha em texto claro.

### Etapa 1 — /api/pedido/[id] retorna 404 quando não encontrado
- `src/app/api/pedido/[id]/route.ts`: adicionado `if (!pedido)` retornando 404 com `{"error":"Pedido não encontrado."}`; mantido 500 apenas para erro real de banco; adicionado `return NextResponse.json(pedido)` quando encontrado.
- `src/app/api/pedido/[id]/route.test.ts`: novo teste (200, 404, 500).
- `src/lib/__tests__/pedido-publico.test.ts`: novo teste (encontrado, não encontrado, código inválido, external_reference).
- Commit `86f4018`.

### Etapa 2 — Identificação confiável do IP
- `src/lib/client-ip.ts`: nova função única `getClientIp()`; ordem de leitura: `x-vercel-forwarded-for`, `x-real-ip`, `x-forwarded-for` (primeiro valor); sem cabeçalho retorna `"local"`.
- `src/lib/rate-limit.ts`, `rate-limit-checkout.ts`, `rate-limit-login.ts`: usam `getClientIp` de `client-ip.ts`; removidos `x-vercel-ip` e `cf-connecting-ip` (spoofáveis).
- `src/lib/__tests__/client-ip.test.ts`: 6 testes (inclui provar que `cf-connecting-ip` e `x-vercel-ip` forjados são ignorados).
- `src/lib/__tests__/rate-limit.test.ts`: atualizado para `"local"`.
- `src/app/admin/actions.ts`, `src/app/admin/incidentes/actions.ts`: import corrigido.
- Commit `e44247c`.

### Etapa 3 — Rate limit e ban de IP compartilhados (Upstash + Turso)
- `src/lib/rate-limit.ts`: reescrito com `@upstash/ratelimit` + `@upstash/redis`; geral 60/min; fallback em memória sem Upstash; erro no Redis: deixa passar (geral/checkout).
- `src/lib/rate-limit-checkout.ts`: checkout 5/min; mesmo padrão.
- `src/lib/rate-limit-login.ts`: login 3/min; **falha fechado** se Redis indisponível.
- `src/lib/ip-ban.ts`: reescrito para Redis com TTL; fallback em memória; funções agora async.
- `src/lib/security-log.ts`: reescrito para Turso (tabela `security_events` com `CREATE TABLE IF NOT EXISTS`); todo uso de `fs` removido.
- `src/app/admin/actions.ts`, `src/app/admin/incidentes/actions.ts`, `src/app/admin/(painel)/seguranca/actions.ts`, `src/app/admin/(painel)/seguranca/page.tsx`: chamadas com `await`.
- `src/lib/__tests__/rate-limit.test.ts`: atualizado para async.
- `.npmrc`: configurado para contornar problema de node_modules no Windows.
- Commits `da83639` e `12fbfe7`.

### Etapa 4 — Limite de quantidade por item
- `src/lib/checkout-limits.ts`: novo arquivo com `MAX_QTY_PER_ITEM = 10`.
- `src/app/api/checkout/route.ts` e `src/app/api/pedido-whatsapp/route.ts`: validação de quantidade (1-10); retorna 400 acima de 10.
- `src/lib/__tests__/checkout-limits.test.ts`: 3 testes.
- Commit `e59ef96`.

### Etapa 5 — Webhook do Mercado Pago
- `src/app/api/webhook/route.ts`: bloco catch agora retorna **500** em erro interno (antes retornava 200), para o Mercado Pago tentar novamente.
- Mantido: assinatura inválida = 401, janela anti-replay 5 min, idempotência por `mp_payment_id`, eventos não relevantes = 200.
- Commit `f3d5b37`.

### Estatísticas finais
- `npm run build` ✓ passou
- `npm test` ✓ 41 testes passando (11 arquivos)
- Último commit: `f3d5b37`

---

## 2. Melhorias pendentes

### Alta prioridade

1. **Push para o GitHub/Vercel**
   - Os commits estão locais. Push pendente para `origin main` para disparar o deploy na Vercel (`amtech-smoke-shop.vercel.app`).
   - Comando: `git push origin main`

2. **Configurar variáveis de ambiente na Vercel**
   - `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN` precisam ser definidas nas Environment Variables da Vercel para o rate limit funcionar em produção.
   - Sem elas, o rate limit cai no fallback em memória e não é compartilhado entre instâncias serverless.

3. **Remover `CHAVES_INCIDENTES.md` do histórico do Git**
   - O arquivo foi removido do versionamento (working tree), mas ainda existe no histórico do commit `f925ac3`. Quem tiver acesso ao repositório pode recuperar o conteúdo com `git show f925ac3:CHAVES_INCIDENTES.md`.
   - Recomendado: usar `git filter-repo` ou `git filter-branch` para apagar do histórico, depois force-push.

### Média prioridade

4. **Testes de idempotência do webhook com banco real**
   - Não foi possível criar teste de integração que simule falha do banco e reenvio de pagamento. A lógica de idempotência existe no código (verificação de `mp_payment_id` antes de atualizar), mas não está coberta por teste automatizado.

5. **Verificar deploy na Vercel**
   - Após o push, confirmar que o build passa na Vercel e que os endpoints estão respondendo corretamente.

### Baixa prioridade

6. **Documentar o comportamento de falha fechada do login**
   - O login admin bloqueia se o Redis estiver indisponível (fail-closed). Isso deve ser documentado para operações de emergência.

7. **Revisar o arquivo `.npmrc`**
   - Foi criado para contornar problema de node_modules no Windows. Verificar se é necessário manter em produção.

---

## 3. Arquivos modificados neste ciclo

```
src/lib/client-ip.ts (novo)
src/lib/__tests__/client-ip.test.ts (novo)
src/lib/checkout-limits.ts (novo)
src/lib/__tests__/checkout-limits.test.ts (novo)
src/lib/rate-limit.ts
src/lib/rate-limit-checkout.ts
src/lib/rate-limit-login.ts
src/lib/ip-ban.ts
src/lib/security-log.ts
src/lib/__tests__/rate-limit.test.ts
src/lib/__tests__/pedido-publico.test.ts (novo)
src/app/api/pedido/[id]/route.ts
src/app/api/pedido/[id]/route.test.ts (novo)
src/app/api/checkout/route.ts
src/app/api/pedido-whatsapp/route.ts
src/app/api/webhook/route.ts
src/app/api/frete/route.ts
src/app/api/cupom/route.ts
src/app/admin/actions.ts
src/app/admin/incidentes/actions.ts
src/app/admin/(painel)/seguranca/actions.ts
src/app/admin/(painel)/seguranca/page.tsx
README.md
DOCUMENTACAO_SISTEMA.md
```

---

*Relatório gerado em: $(date)*
*Branch: main | Último commit: f3d5b37*
