# Arquitetura e direção visual — TDT Recrutamento

## Arquitetura
- Aplicação Web React + Vite no frontend, Express + tRPC no backend e Drizzle ORM sobre MySQL gerenciado.
- Rota `/` para a central de gestão; `/recrutamento` para a área pública de carreiras; `/admin` mantém o painel operacional de candidaturas.
- Rotas privadas devem ser protegidas por Manus OAuth e autorização por `users.role`.
- O bot anexado é Node.js 22 + Discord.js 14. A integração recomendada é por API autenticada entre bot e backend, mantendo TOKEN e credenciais apenas em secrets de runtime.
- Módulos do bot mapeados para o painel: tickets, registros, metas, membros ativos, cofre, ausências, liderança, mérito, medalhas e calculadora.
- Entidades planejadas: `jobs`, `applications`, `application_events`, `application_files` e `notifications`.
- Arquivos de candidatura usarão storage privado (`private/...`), com apenas a chave persistida no banco e URLs assinadas emitidas pelo backend.
- A primeira entrega mantém dados demonstrativos no cliente para validar fluxo e linguagem visual sem gravar dados reais.

## Direção visual

### Estilos considerados
- **Editorial operacional** (0,06): tipografia forte, espaços generosos, cartões compactos e detalhes de fluxo de trabalho.
- **Startup colorida** (0,04): cores saturadas, ilustrações e blocos arredondados.
- **Corporativo essencial** (0,03): azul institucional, tabelas densas e hierarquia conservadora.

Escolhido: **Editorial operacional**.

### Design Movement
Editorial de produto com influência de publicações de negócios contemporâneas: conteúdo humano, precisão operacional e uma camada de calor visual.

### Core Principles
1. Clareza antes de decoração: cada seção responde ao próximo passo do candidato ou recrutador.
2. Calor com credibilidade: marinho profundo e areia dão confiança; coral sinaliza ação.
3. Ritmo editorial: títulos curtos, números de apoio e blocos assimétricos em vez de uma grade genérica.
4. Estado visível: filtros, etapas e status são sempre legíveis sem depender de cor isolada.

### Color Philosophy
Marinho quase preto (`#102A43`) ancora o sistema e transmite segurança para decisões de contratação. Areia clara (`#F7F3ED`) deixa a área pública acolhedora. Coral queimado (`#F26B5B`) é a assinatura de ação — usado em CTAs, indicadores e pequenos acentos, sem dominar a interface. Verde sálvia e âmbar aparecem apenas para estados de processo.

### Layout Paradigm
Uma coluna editorial com bordas alinhadas e blocos laterais de informação. O hero usa uma composição 7/5: narrativa à esquerda e busca guiada à direita. Na área interna, o pipeline ocupa a faixa principal e a lista fica ancorada abaixo, como um quadro de operações.

### Signature Elements
- Monograma TDT dentro de um quadrado marinho com corte coral.
- Marcadores de etapa em forma de pílulas com linha de progresso.
- Micro-rótulos em caixa alta com espaçamento amplo, inspirados em índices editoriais.

### Interaction Philosophy
Interações devem ser rápidas e explícitas: filtros respondem instantaneamente, cards elevam levemente no hover, drawers preservam o contexto da lista e CTAs usam verbos diretos. O painel mostra o estado atual antes de qualquer detalhe secundário.

### Animation
Transições curtas de 160–220ms para hover, foco e abertura de drawer. O drawer entra pela direita com deslocamento discreto; o pipeline usa uma entrada escalonada somente na primeira renderização. Evitar movimento ornamental contínuo.

### Typography System
Usar `Space Grotesk` para títulos, números e navegação principal; usar `DM Sans` para corpo, labels e dados tabulares. H1 de 56–72px no desktop com line-height 0.98; H2 de 32–40px; corpo de 15–16px; micro-rótulos de 10–11px, peso 700 e tracking de 0.16em.

### Brand Essence
A TDT conecta pessoas que querem fazer trabalho relevante com times que estão construindo o próximo capítulo. Personalidade: direta, humana, inquieta.

### Brand Voice
Frases curtas, confiantes e convidativas, sem jargão de RH. Exemplos: “Encontre um lugar para fazer acontecer.” e “Seu próximo capítulo pode começar aqui.”

### Wordmark & Logo
O logo textual usa “TDT” em letras geométricas compactas, acompanhado do descriptor “RECRUTAMENTO”. O monograma é um bloco quadrado com um corte coral no canto inferior, servindo como assinatura nas barras e cards.

### Signature Brand Color
Coral queimado `#F26B5B` — a cor de movimento da TDT, reservada para ação e progresso.
