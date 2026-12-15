# Confiança no Piso: cada nível é um cenário do ano

Status: em andamento

## Problema
Hoje a nota de confiança mede o **Target** num mês ruim. Para tirar 7, o Target acaba descendo ao patamar de um ano difícil, e o Piso, abaixo dele, vira um cenário pior que o pior caso: a meta fica conservadora duas vezes e o Stretch vira o ano normal. A pergunta também não diz qual nível está sendo avaliado.

## Objetivo
Cada nível descreve um cenário do ano (difícil, normal, bom, excepcional), e o teste de realidade passa a perguntar sobre o **Piso**, o cenário difícil.

## Escopo
- Novos textos dos quatro níveis, como cenários.
- A nota de confiança passa a medir o Piso, com o valor dele na pergunta.
- Ajuste com nota até 6 passa a ser reduzir o Piso (ou manter e justificar).
- O que zera a nota passa a ser mudar o Piso (e não o Target).
- Mesma regra nos KRs do Big 3 (etapa 5) e nos objetivos por área (etapa 7).
- Atualizar a spec `niveis-kr.md` apontando para esta.

## Fora de escopo
- Uma segunda nota para o Target.
- Mudar a ordem, os obrigatórios ou a validação dos níveis.
- Mudar os rótulos de atingimento ("Não atingido", "Atingimento mínimo", "Atingido", "Superado", "Extraordinário").

## Comportamento

### Os níveis como cenários
| Nível | Texto novo (sob o campo) |
|---|---|
| Piso | Ano difícil: o que você entrega mesmo com meses ruins e imprevistos. |
| Target | Ano normal, com altos e baixos. É o resultado esperado. |
| Stretch | Ano bom: tudo encaixa e você executa acima do plano. |
| Moonshot | Ano excepcional. Muito ambicioso, mas não impossível. |

- A dica do tipo "Numérico" passa a ser "Piso a Moonshot: do ano difícil ao excepcional".
- O Target continua em destaque no editor (é o resultado esperado). O Piso ganha a marca "· vale a nota" ao lado do rótulo.

### A pergunta de confiança
- **KR numérico:** "Mesmo com meses ruins, quão confiante você está de chegar pelo menos ao Piso (**3.000 R$**)?" O valor e a unidade vêm do KR.
- **KR de marco** (feito ou não feito, sem níveis): "Mesmo com meses ruins, quão confiante você está de concluir este marco?"
- A régua continua de 0 a 10: de 7 a 10 segue; até 6, ajustar.

### Teste de realidade (etapa 5)
- Texto da etapa: "Para cada KR, a pergunta é sobre o Piso, o seu ano difícil: mesmo com meses ruins, cansado, sem tempo e com imprevistos, você chega pelo menos lá? De 7 a 10, segue. Até 6, o Piso precisa caber na vida real: reduza o Piso e dê a nota de novo."
- Com nota até 6, o painel diz "Reduza o Piso até ele caber num ano com meses ruins." A aba passa a ser "Ajustar o piso".
- "Salvar ajuste" fica ativo ao mudar Piso, partida, prazo, título ou unidade; a dica vira "Mude o piso, o prazo ou o texto para salvar."
- O card mostra a métrica completa (todos os níveis), como hoje.

### Objetivos por área (etapa 7)
- Mesma pergunta. Com nota até 6: "Considere reduzir o Piso até ele caber num ano com meses ruins."

### Resumo
- O selo de nota (x/10) passa a ter a dica "Confiança no Piso".

### O que zera a nota
- Mudar Piso, partida, título, tipo, unidade ou prazo zera a nota e a justificativa.
- Mudar Target, Stretch, Moonshot ou o valor atual não zera.

## Dados
Nenhum campo novo. Notas já dadas ficam como estão (hoje não há nenhuma no banco).

## Critérios de aceite
- [ ] O editor de KR mostra os quatro textos novos dos níveis e a marca "vale a nota" no Piso.
- [ ] No Teste de realidade, a pergunta de um KR numérico cita o Piso com valor e unidade; a de um marco fala em concluir o marco.
- [ ] Com nota até 6, o painel pede para reduzir o Piso; mudar só o Target não ativa "Salvar ajuste".
- [x] Dado um KR com nota, quando mudo o Piso, então a nota zera; quando mudo o Target, então a nota continua.
- [ ] Nos objetivos por área, a pergunta e a dica de nota baixa falam do Piso.
- [x] A spec `niveis-kr.md` aponta para esta na seção de confiança.
- [x] `npm run lint` e `npm run build` passam.

## Decisões técnicas
- `GOAL_FIELDS` troca `target` por `floor`.
- `confidenceQuestion(kr)` em `okr.ts` monta a pergunta; `ConfidenceScale` recebe a pergunta pronta em vez da constante `CONFIDENCE_QUESTION`.
- `LEVELS` ganha os textos novos; a marca do Piso sai de um campo `rated: true` no nível.

## Tarefas
- [x] 1. Regras: `GOAL_FIELDS`, `confidenceQuestion`, textos de `LEVELS`.
- [x] 2. Telas: editor de KR, Teste de realidade, objetivos por área, Resumo.
- [x] 3. Atualizar `niveis-kr.md`; lint, build e conferir os critérios.

## Verificação (15/12/2026)
- Regras checadas com script sobre KRs de exemplo: pergunta com o Piso e o valor, pergunta de marco, mudar o Piso zera a nota, mudar Target ou Stretch não zera, "Salvar ajuste" só ativa ao mudar o Piso (ou partida, prazo, texto).
- Falta ver as telas em produção (editor, Teste de realidade, objetivos por área).

## Perguntas abertas
- Nenhuma.
