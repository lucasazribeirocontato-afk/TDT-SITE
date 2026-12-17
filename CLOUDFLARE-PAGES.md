# Publicar no Cloudflare Pages

Este projeto agora usa **Supabase Auth** e uma **Cloudflare Pages Function** para o painel. O Manus OAuth não é mais necessário.

## Configuração de build

- **Framework preset:** Vite
- **Build command:** `pnpm run build:static`
- **Build output directory:** `dist/public`
- **Node version:** 20 ou superior
- **Root directory:** `/`

O ideal é usar **Deploy via Git** no Cloudflare Pages, porque a pasta `functions/` também precisa ser publicada. Um upload direto somente de `dist/public` publica o front-end, mas não leva a API do painel.

## Variáveis públicas do front-end

No ambiente **Production** do Cloudflare Pages, adicione:

- `VITE_SUPABASE_URL`: **Project URL** do projeto Supabase.
- `VITE_SUPABASE_ANON_KEY`: chave **anon/public** em Project Settings → API.

Opcionalmente:

- `VITE_GOOGLE_MAPS_API_KEY`: somente se alguma tela usar o componente de mapa.

Nunca use a chave `service_role` no navegador.

## Secrets da Pages Function

Adicione como secrets, não como variáveis expostas no front-end:

- `SUPABASE_SERVICE_ROLE_KEY`: chave service_role em Project Settings → API.
- `TDT_DISCORD_API_SECRET`: segredo compartilhado entre o bot e a Pages Function.
- `PAINEL_ADMIN_EMAILS`: e-mails autorizados separados por vírgula, por exemplo `admin@empresa.com,gestor@empresa.com`.

A Function espera estas rotas:

- `GET /api/painel`: exige `Authorization: Bearer <access_token>` do Supabase.
- `POST /api/painel`: exige o header `x-tdt-secret` e é usado pelo bot.
- `PATCH /api/painel`: exige `Authorization: Bearer <access_token>` e atualiza a meta semanal com `{ "valor": 35000 }`.
- `GET /api/painel` com `x-tdt-secret`: retorna somente a configuração de meta para o bot.

## Configuração do Supabase

1. Crie um projeto no Supabase.
2. Ative **Authentication → Providers → Email**.
3. Crie os usuários autorizados em **Authentication → Users**.
4. Execute no SQL Editor o arquivo `supabase/migrations/0001_tdt_panel_state.sql`.
5. Configure as variáveis públicas e secrets acima no Cloudflare.

## Integração do bot

O bot deve enviar o JSON agregado do painel para:

```text
POST https://SEU-DOMINIO/api/painel
x-tdt-secret: o-mesmo-valor-de-TDT_DISCORD_API_SECRET
Content-Type: application/json
```

O token do Discord nunca deve ser enviado para o navegador, para o GitHub ou para o Cloudflare Pages.

No painel autenticado, a seção **Configuração das metas** permite alterar o valor semanal. O bot consulta essa configuração a cada minuto usando `TDT_PANEL_URL` e `TDT_DISCORD_API_SECRET`; o novo valor passa a ser usado nas aprovações, ranking, fechamento e advertências. O comando `/metas` no Discord continua funcionando como alternativa e também pode alterar o valor localmente.

## Migração de dados antigos

A antiga implementação em `netlify/functions/painel.mjs` usava Netlify Blobs. Ela não é mais usada pelo painel. Se houver um backup antigo, faça uma chamada autenticada `POST /api/painel` com o JSON do painel para gravá-lo na tabela Supabase.

A página pública de recrutamento continua disponível em `/recrutamento` e não exige autenticação.
