# Big 3 parcial: avançar com o OKR nº 1

Status: em andamento

## Problema
Na etapa 4 só dá para avançar com os três OKRs completos (objetivo e todos os KRs). Quem ainda não sabe o OKR das áreas nº 2 e nº 3, ou quer pensar melhor num KR, fica travado na etapa e não chega ao resto do planejamento.

## Objetivo
Avançar da etapa 4 com o objetivo nº 1 e pelo menos um KR completo, e completar o resto depois, voltando ao Big 3.

## Escopo
- Regra nova da etapa 4: pronta quando o OKR nº 1 (área em 1º nas Prioridades) tem objetivo escrito e pelo menos um KR completo.
- OKRs nº 2 e nº 3 e KRs incompletos passam a ser "para depois": aparecem como pendentes, mas não travam.
- Etapas seguintes passam a considerar só o que está completo (detalhes em Comportamento).
- Resumo mostra o que ficou para depois, com link para o Big 3.

## Fora de escopo
- Mudar o que conta como KR completo (níveis, partida, prazo, SMART continuam iguais).
- Lembretes ou avisos fora do app para completar o Big 3.
- Avançar sem nenhum KR completo no nº 1.

## Comportamento
- **Etapa 4 (Big 3):**
  - "Falta" no rodapé lista só o que trava: escrever o objetivo nº 1 e/ou completar um KR do nº 1.
  - Cada bloco continua mostrando o próprio estado ("OKR completo" ou o que falta). Nos blocos nº 2 e nº 3 e nos KRs incompletos do nº 1, o texto deixa claro que é "para depois", sem tom de erro.
  - Um KR incompleto ao lado de um completo não impede avançar.
- **Etapa 5 (Teste de realidade):**
  - Só KRs completos recebem nota de confiança. KRs incompletos não aparecem para nota; a etapa mostra quantos ficaram para depois, com link para o Big 3.
  - OKRs sem objetivo escrito não aparecem.
  - Quando um KR é completado depois, ele passa a precisar de nota: a etapa 5 volta a ficar pendente até você dar a nota (como já acontece hoje quando você muda a meta de um KR). Avançar no Big 3 leva direto para essa nota.
- **Etapa 6 (Áreas):** só os OKRs do Big 3 com objetivo escrito precisam de área. Os sem objetivo aparecem como "a completar" e não travam.
- **Resumo:** OKRs sem objetivo aparecem como "A completar no Big 3"; KRs incompletos aparecem como rascunho, sem nota. Totais do ano contam só o que está completo.
- **Quadra:** a etapa 4 conta como concluída pela regra nova; o que está para depois não muda a contagem.

## Dados
Nenhum campo novo. A regra usa o que já existe: título do objetivo e `krIssues` de cada KR.

## Critérios de aceite
- [ ] Com só o objetivo nº 1 e um KR completo, o botão "Avançar" da etapa 4 fica habilitado e leva ao Teste de realidade.
- [ ] Sem objetivo nº 1, ou sem nenhum KR completo no nº 1, o botão fica desabilitado e o "Falta" diz o que fazer.
- [ ] No Teste de realidade, só aparecem para nota os KRs completos; o aviso mostra quantos ficaram para depois.
- [x] Completar depois um KR do nº 2 faz a etapa 5 voltar a pedir nota só para ele.
- [x] Na etapa 6, um OKR sem objetivo não exige área.
- [ ] No Resumo, OKRs e KRs incompletos aparecem como "A completar" / rascunho, com link para o Big 3.
- [ ] Um plano já completo continua completo, sem mudança.
- [x] `npm run lint` e `npm run build` passam.

## Decisões técnicas
- Uma função `isKrComplete(kr)` (sem `krIssues`) e `isObjectiveStarted(objective)` (objetivo escrito) em `okr.ts`, usadas por `big3Missing`, `realityMissing`/`focusKeyResults`, `areasMissing`, `yearTotals` e pelo Resumo.

## Tarefas
- [x] 1. Regra nova em `okr.ts` (`big3Missing`) e textos "para depois" na etapa 4.
- [x] 2. Teste de realidade só com KRs completos e aviso dos que ficaram para depois.
- [x] 3. Áreas: só OKRs com objetivo precisam de área.
- [x] 4. Resumo e totais: "A completar" e rascunhos.
- [ ] 5. Verificação no navegador com plano parcial e com plano completo; lint e build.

## Verificação (15/12/2026)
- Regras checadas com um script sobre planos de exemplo (fora da conta): avanço com o nº 1 e um KR, nota só para KRs completos, KR completado depois volta a pedir nota, área só para OKRs com objetivo, totais só com o que está completo.
- Falta ver as telas no navegador com um plano parcial (a conta está vazia de propósito).

## Perguntas abertas
- (resolvida) "Objetivo principal" é o OKR nº 1, da área em 1º nas Prioridades.
