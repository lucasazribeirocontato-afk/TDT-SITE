# Integração TDT Management + Discord

O backup analisado contém um bot Node.js 22 + Discord.js 14 com os módulos de tickets, registros, metas, membros ativos, cofre, ausências, liderança, mérito, medalhas e calculadora. O site foi preparado visualmente para esses módulos, mas não deve ler diretamente o `config.json`, `cofre.db` ou o token do bot.

## Próxima etapa segura

O bot deve expor uma pequena API autenticada, ou enviar eventos para a API do site. O token do Discord permanece somente no ambiente do bot. O site usa um segredo separado para validar chamadas do bot.

### Endpoints sugeridos

- `POST /api/discord/events` — recebe eventos de registro aprovado, movimentação do cofre, nova ausência, nova meta ou ticket criado.
- `GET /api/discord/summary` — retorna indicadores agregados para o dashboard.
- `GET /api/discord/members` — retorna membros ativos autorizados para o painel.
- `GET /api/discord/commands` — retorna comandos disponíveis e estado de configuração.
- `POST /api/discord/commands` — solicita uma ação administrativa, sempre com autorização por cargo/usuário.

## Segurança

- Nunca enviar `TOKEN`, `.env`, `config.json`, `cofre.db` ou IDs sensíveis ao frontend.
- Armazenar o segredo da integração como secret de runtime no backend.
- Validar assinatura, timestamp e replay em cada chamada do bot.
- Revalidar permissões no backend; não confiar em cargos enviados pelo navegador.
- Registrar auditoria das ações administrativas.
- Migrar dados persistentes do `config.json` e SQLite para tabelas do banco quando a integração entrar em produção.

## Escopo visual entregue

A rota `/` é a central de gerência vermelha/preta. A rota `/recrutamento` mantém a área pública de carreiras e `/admin` mantém o painel de candidaturas. O card de Discord usa o estado “Integração preparada” até que o endpoint e as credenciais sejam configurados.
