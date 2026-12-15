---
version: 1
slug: "src-app-onboarding"
primary_target: "src/app/onboarding"
related_targets: ["src/features/onboarding"]
---

## Scope
Todas as telas do onboarding (`/onboarding/*`: Fogão, Roda da Vida, Prioridades, Big 3, Realidade, Áreas, Objetivos, Resumo) e o redirecionamento inicial. Modo: Operate. Redesign total; função, conteúdo e regras ficam.

## Audience, job, constraints
O Périco (e, no futuro, outras pessoas) planejando o ano numa sessão longa e reflexiva, no computador e no celular em igual medida. Cada etapa obriga uma decisão antes de avançar. Visual fixado pelo design system "Périco" (artifact AEyrEFttw34JgvEAiDTrVj), adaptado da palestra para a web.

## Direction contract
THESIS: Uma etapa por tela, organizada como uma quadra vista de cima. As 7 etapas são estações numa linha de quadra no topo; a única ação fica sempre no mesmo lugar, embaixo. Recusa o stepper genérico de bolinhas numeradas e o wizard de cards sombreados.

OWN-WORLD: Fundo `surface` #f5f7fb (claro) / #0a111e (escuro, por preferência do sistema), texto `ink`, um só azul `cobalt` #2a64f0 para a ação, a etapa atual e a seleção; `cobalt-soft` para destaque suave; `night` para o vidro do fogão e blocos de cor. Space Grotesk em títulos, números e rótulos; Inter em texto e controles. Sem sombra, sem degradê, sem cor de alerta: ênfase por peso, tamanho e azul. Linhas de quadra retas (2px fina, 6px a rede) saindo das bordas. Ícones de traço 2px. Botões e chips sempre pílula.

STORY: A pessoa entende em que etapa está e quanto falta, olhando a linha da quadra; faz a escolha da etapa na área de trabalho; lê na barra de baixo o que falta e avança. No fim, o Resumo mostra o ano decidido.

FIRST VIEWPORT: Topo: monograma + "Metas 2027" à esquerda; à direita, nada de ruído. Logo abaixo, a linha das 7 etapas atravessando a largura: traço fino `court`, estações com número e nome; a etapa atual é uma linha cheia de 6px em cobalt, as concluídas em cobalt fino. Área de trabalho: coluna de texto (rótulo da etapa, h1 48px, subtítulo 21px) e, ao lado em telas largas, o instrumento da etapa (fogão em night com chamas azuis de gás; roda; lista). Barra fixa embaixo: voltar à esquerda, "falta" e a pílula cobalt à direita.

FORM: "Quadra no topo, ação embaixo", candidata 7 da minha lista ordenada, chave da semente 2bbe0422. Elevações: só a etapa atual é linha cheia (do mapa de metrô); só quatro tamanhos de texto no app (do horário de bolso). Movimento assinatura: a linha da etapa atual desliza para a próxima estação ao avançar.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Memorable moment
O fogão de vidro escuro com chamas de gás azuis: a intensidade é tamanho e luz da chama, em tons do próprio cobalt.

## Unresolved
- Acompanhamento (fora do onboarding) ainda não existe; herdará este mundo.
