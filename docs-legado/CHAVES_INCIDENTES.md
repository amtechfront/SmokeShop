# Chaves de Acesso — Relatório de Incidentes

Gerado em: 08/12/2026

## Variáveis de ambiente

### INCIDENT_VIEWER_SECRET
Habilita o visualizador de incidentes (aba Segurança no painel admin).
Valor: `aPdTKQmiJL3H45nQ`

### INCIDENT_PASSWORD_HASH
Hash scrypt da senha de login de incidentes.
Valor: `scrypt:2e48d1b691400115a26d6cd9d37ab1ba:f02af4824df37467bff0f1027b37df21dc08a0be07bb32a6b90088472a151ab8362cf22acc09eaf61cc8008ccf6df814b33124ed1bff718206938bdc8b703db1`

## Senha para login

Valor: `YRtUMzFmLMAac4wD`

## Onde configurar

### Desenvolvimento local (`.env.local`)
Adicione as duas variáveis acima ao arquivo `.env.local` na raiz do projeto.

### Produção (Vercel)
Vá em **Settings → Environment Variables** do projeto `amtech-smoke-shop` e adicione:
- `INCIDENT_VIEWER_SECRET` = `sCVkRiEsMkERSkmn`
- `INCIDENT_PASSWORD_HASH` = `scrypt:c26f0cc37e984d6d71d46e5e93d6dfbc:9cb803ca0b81bfb2c8276ade63bee9ae191a31b3fe4be98fa9c0ffe8fdc86fa7623c6f53e3087c9e395a25115cb4fe75ae0514b252d04360283f00f33b15b321`

Depois faça redeploy.

## Como acessar
1. Acesse `/admin/incidentes/login`
2. Digite a senha: `YRtUMzFmLMAac4wD`
3. A aba **Segurança** no painel admin (`/admin/seguranca`) estará liberada

> ⚠️ Guarde este arquivo em local seguro. A senha de login não pode ser recuperada depois.