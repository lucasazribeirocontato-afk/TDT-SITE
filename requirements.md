# Requisitos — TDT Recrutamento

## Objetivo
Criar uma central de gestão para a TDT, com identidade visual vermelha e preta, que reúna indicadores, operação diária, equipe, metas, cofre, ausências, tickets e integração com o bot do Discord. O recrutamento permanece disponível como área integrada do mesmo projeto.

## Gestão e Discord
- Dashboard principal de gerência com indicadores da operação.
- Atalhos para metas semanais, membros ativos, cofre e ausências.
- Área de atividade recente e pendências de aprovação.
- Central visual para status e comandos do bot Discord.
- Preparação para comandos slash, alertas automáticos e permissões por cargo do Discord.

## Escopo do MVP
- Página pública de carreiras com apresentação da TDT e oportunidades abertas.
- Busca e filtros por área, localidade e modalidade de trabalho.
- Detalhes de vaga com responsabilidades, requisitos e benefícios.
- Formulário de candidatura associado à vaga, incluindo dados pessoais, experiência, mensagem e currículo.
- Confirmação de recebimento e acompanhamento básico do status pelo candidato.
- Painel interno autenticado para pesquisar, filtrar e acompanhar candidaturas.
- Pipeline com etapas recebida, triagem, entrevista, aprovado e encerrado.
- Visualização do perfil completo, currículo e histórico do candidato.
- Cadastro e gerenciamento de vagas pela equipe responsável.
- Comunicação com candidatos por notificações de recebimento e atualização de status.
- Armazenamento privado de currículos e anexos, acessível somente a usuários autorizados.

## Primeira entrega visual
- Interface pública de carreiras com dados demonstrativos.
- Interação de busca/filtros e seleção de vaga.
- Drawer de detalhes com CTA de candidatura.
- Painel interno demonstrativo com visão de funil, lista de candidatos e status.
- Navegação entre a área pública e o painel sem depender de login simulado.

## Restrições e decisões
- A autenticação real do painel deve usar Manus OAuth; não criar login local fictício.
- Currículos e anexos devem ser classificados como arquivos privados e servidos por backend autenticado.
- O banco gerenciado é a fonte persistente para vagas, candidaturas, eventos e permissões.
- O MVP visual pode usar dados locais até a camada de procedimentos tRPC e migrações ser conectada.
