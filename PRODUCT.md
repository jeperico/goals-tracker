# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Hoje, uma pessoa: o próprio Périco, planejando e acompanhando as metas do ano (2027). Ele já mantém metas há três anos numa planilha, com dezenas de metas por área e nota mensal de 0 a 5. No futuro o app pode atender outras pessoas com o mesmo hábito; decisões de produto não devem impedir isso (sem dados pessoais embutidos no código, linguagem que funcione para outra pessoa), mas não há login nem múltiplos usuários por enquanto.

## Product Purpose
Transformar o planejamento anual de metas numa reflexão estruturada antes de virar lista: primeiro olhar o ano que passou (Fogão de 4 bocas, Roda da Vida), depois escolher foco (Prioridades), definir os Big 3 como OKRs, testá-los contra a realidade, e por fim organizar o resto em áreas da vida com objetivos e KRs. Depois do onboarding, o app vira ferramenta de acompanhamento ao longo do ano (check-in mensal, evidências, desempenho por área e geral; ainda não construído).

Sucesso: terminar o ano com menos metas abandonadas e mais clareza sobre onde a energia foi gasta.

## Positioning
Não é um to-do list nem um app de hábitos. É um método: escolher o que fica em fogo baixo é tão importante quanto escolher o foco. Cada etapa obriga uma decisão (o que cede, o que é resultado e não tarefa, quão confiante estou num mês ruim) antes de deixar avançar.

## Operating Context
- Uso em dois momentos: o onboarding, uma vez por ano, longo e reflexivo (muitos campos, textos livres); e o acompanhamento, curto e recorrente (mensal).
- Usado no computador e no celular em igual medida: as duas telas precisam ser confortáveis para as duas fases.
- Metodologias que o app aplica: Fogão de 4 bocas (família, amigos, saúde, trabalho), Roda da Vida (10 áreas, 0–10), OKR (objetivo + 1 a 3 KRs), SMART, teste de realidade (confiança 0–10 num mês ruim), escada de alvos (degraus até o alvo).
- Dados ficam só no navegador (localStorage), com exportar/importar JSON.

## Capabilities and Constraints
- Next.js 16 (App Router, Cache Components), React 19 com React Compiler, Tailwind v4, Biome. Todas as rotas são estáticas; o estado é do cliente.
- Onboarding em 7 etapas + resumo, com specs em `specs/`. Acompanhamento ainda não existe (próxima spec).
- O repositório é público: nenhum conteúdo pessoal das metas reais (planilha, nomes, valores) entra no código ou nas specs.
- Idioma: português do Brasil.
- Em aberto: acompanhamento mensal, nota 0–5, evidências, pausa de metas, multiusuário.

## Brand Commitments
- O app carrega a marca pessoal do Périco: monograma e assinatura, e a voz do design system "Périco" (artifact https://claude.ai/artifact/AEyrEFttw34JgvEAiDTrVj), adaptado da apresentação de palestra para a web.
- Voz: português do Brasil, primeira pessoa, frases curtas e afirmativas, verbos de ação, sem emoji, sem exclamações em série, sem jargão motivacional ("jornada incrível").
- O Fogão de 4 bocas é um elemento que o usuário gosta e quer manter; a Roda da Vida é uma boa ideia que pode melhorar.

## Evidence on Hand
- Conteúdo do próprio usuário digitado no app (fica só no navegador dele).
- Nenhum depoimento, cliente ou métrica de uso existe: não inventar.

## Product Principles
- Escolher é cortar: toda etapa deixa explícito o que fica de fora.
- Resultado, não tarefa: o app empurra para metas mensuráveis e com prazo.
- Realista antes de ambicioso: confiança baixa pede ajuste, não coragem.
- Poucas frentes bem cuidadas valem mais que uma lista longa.
- Os dados são do usuário: locais, exportáveis, sem conta obrigatória.
