# KRs numéricos com 4 níveis: Piso, Target, Stretch, Moonshot

Status: concluída

## Problema
O KR numérico hoje é Partida → até 4 degraus → Alvo. Cada KR acaba com uma escada diferente (de 1 a 5 valores), sem dizer o que cada degrau significa. Não dá para comparar KRs nem saber qual valor é o compromisso e qual é só ambição.

## Objetivo
Todo KR numérico tem a mesma escala de quatro níveis com significado fixo, e o compromisso é o Target.

## Escopo
- Trocar Partida + degraus + Alvo por **Piso, Target, Stretch e Moonshot** no editor de KR (Big 3 e áreas).
- Explicar no editor o que cada nível significa.
- Validar a ordem dos níveis e a direção (aumentar ou reduzir).
- Mostrar os níveis no Teste de realidade, nos Objetivos por área e no Resumo.
- Migração v3 → v4 sem perder o Alvo.

## Fora de escopo
- **Avaliação do atingimento** (Abaixo do piso / Atingimento mínimo / Atingido / Superado / Extraordinário): depende do acompanhamento, que ainda não existe. Fica para a spec de acompanhamento.
- Validar se o Stretch é "evolução de verdade" e não só um incremento pequeno, ou se o Moonshot é ambicioso o bastante. Isso é julgamento: o editor orienta com texto, não bloqueia.
- KRs do tipo Marco: não mudam.

## Comportamento

### Editor do KR numérico
- Quatro campos numéricos, nesta ordem, cada um com o nome e uma linha curta de significado:
  - **Piso**: mínimo aceitável. Abaixo disso, o KR não foi atingido.
  - **Target**: o compromisso. É o resultado esperado.
  - **Stretch**: superação. Exige execução acima do planejado.
  - **Moonshot**: extraordinário. Muito ambicioso, mas não impossível.
- O campo Unidade continua, e vale para os quatro níveis.
- Target fica destacado como o compromisso (o resto são faixas de desempenho).
- Some o campo Partida e o editor de degraus.

### Regras
- **Obrigatórios:** Piso e Target. Stretch e Moonshot são opcionais.
- **Direção:** Target maior que Piso = aumentar; Target menor que Piso = reduzir. Piso igual a Target deixa o KR incompleto ("o piso é igual ao target").
- **Ordem:** os níveis preenchidos seguem a direção em ordem estrita: Piso → Target → Stretch → Moonshot. Ex.: aumentar 1.000 → 3.000 → 5.000 → 10.000; reduzir 90 → 80 → 75 → 70. Fora disso, o KR fica incompleto com o motivo ("os níveis precisam crescer do piso ao moonshot" ou "diminuir").
- Moonshot pode ser preenchido sem Stretch; a ordem vale para os que estiverem preenchidos.
- **SMART · Mensurável** fica marcado quando Piso e Target estão preenchidos e são diferentes.

### Confiança (Teste de realidade)
- **Substituído por [confianca-no-piso.md](confianca-no-piso.md) (15/12/2026):** a nota passou a medir o **Piso** (o ano difícil), e é mudar o Piso que zera a nota; mudar Target, Stretch ou Moonshot não zera.
- ~~A nota de 0 a 10 mede a confiança no **Target**.~~
- ~~Mudar Target (ou título, tipo, unidade, prazo) zera a nota, como hoje. Mudar Piso, Stretch ou Moonshot não zera.~~

### Exibição
- Texto da métrica: "Aumentar · Piso 1.000 · Target 3.000 · Stretch 5.000 · Moonshot 10.000 R$". Níveis vazios não aparecem.
- Mesmo texto no Teste de realidade, nos Objetivos por área e no Resumo.

### Migração (v3 → v4)
- Alvo vira Target. Partida e degraus são descartados. Piso, Stretch e Moonshot ficam vazios.
- Esses KRs ficam incompletos (falta o Piso) até você preencher. A nota de confiança é mantida, porque o Target não mudou.
- Vale para os dados no navegador, na nuvem (Supabase) e para arquivos JSON importados.

## Dados
KeyResult numérico (schema v4):
```
floor: number | null;     // Piso
target: number | null;    // Target (era o Alvo)
stretch: number | null;   // Stretch
moonshot: number | null;  // Moonshot
```
Saem `start` e `steps`. O resto do KR não muda.

## Critérios de aceite
- [x] Dado um KR numérico novo, então o editor mostra Piso, Target, Stretch e Moonshot com o significado de cada um, e não mostra Partida nem degraus.
- [x] Dado Piso 1.000 e Target 3.000 sem Stretch e Moonshot, então o KR está completo e Mensurável fica marcado.
- [x] Dado só o Target preenchido, então o KR fica incompleto com "preencher piso e target".
- [x] Dado Piso 1.000, Target 3.000, Stretch 2.000, então o KR fica incompleto com o motivo de ordem.
- [x] Dado Piso 90, Target 80, Stretch 75, Moonshot 70, então o KR está completo e a métrica diz "Reduzir".
- [x] Dado um KR com nota de confiança, quando mudo o Stretch, então a nota continua; quando mudo o Target, então a nota zera.
- [x] Dado um estado v3 com KR 0 → 12 com degraus 4, 6, 8, 10 e nota 8, quando o app carrega, então o KR tem Target 12, Piso vazio, nota 8, e aparece incompleto pedindo o Piso.
- [x] Dado um JSON v3 exportado antes, quando importo, então ele é migrado do mesmo jeito.
- [x] Os KRs do tipo Marco continuam iguais.
- [x] `npm run lint` e `npm run build` passam.

## Decisões técnicas
- O campo `target` mantém o nome, para a migração só remover `start`/`steps` e adicionar `floor`, `stretch` e `moonshot` como `null`.
- Migração entra na cadeia existente em `schema.ts` (`MIGRATIONS[3]`), para Big 3 e objetivos das áreas.
- `stepsIssue` vira `levelsIssue`; `MAX_STEPS` e `StepsEditor` saem.
- `GOAL_FIELDS` (o que zera a confiança) perde `start` e mantém `target`. `goalChanged` passa a decidir também quando o "Salvar ajuste" do Teste de realidade fica ativo.
- A spec `areas-okrs.md` cita a escada de alvos; ela fica como histórico, e esta spec a substitui nesse ponto.

## Tarefas
- [x] 1. Schema v4 e migração v3 → v4 (Big 3 e áreas).
- [x] 2. Regras em `okr.ts`: completude, ordem/direção, Mensurável, texto da métrica, campos que zeram a confiança.
- [x] 3. Editor com os 4 níveis e o significado de cada um; tirar Partida e degraus.
- [x] 4. Conferir exibição no Teste de realidade, Objetivos e Resumo; rodar lint e build e checar os critérios.

## Revisão: Partida e Atual

A primeira versão tirou a Partida, e com ela o KR ficou sem base para planejar nem para controlar. Esta revisão traz a Partida de volta e acrescenta o Atual.

### Comportamento
- **Partida** (obrigatória): onde você está ao planejar. Fica fixa. Entra no SMART Mensurável.
- **Atual** (opcional): atualizado ao longo do ano. Não muda a nota de confiança.
- A Partida precisa estar antes do Target, na direção do KR; se já atinge o Target, o KR fica incompleto ("a partida já atinge o target"). Ela pode estar acima do Piso (ex.: o Piso é "não cair abaixo de").
- Mudar a Partida zera a nota de confiança, como mudar o Target.
- Com o Atual preenchido, o editor, os Objetivos e o Resumo mostram o nível alcançado: "Atual 2.000 R$ · Atingimento mínimo". Escala: Não atingido (abaixo do Piso), Atingimento mínimo (Piso), Atingido (Target), Superado (Stretch), Extraordinário (Moonshot).
- Métrica: "Aumentar a partir de 500 · Piso 1.000 · Target 3.000 · … R$".

### Dados (schema v5)
```
start: number | null;    // Partida
current: number | null;  // Atual
```

### Migração
- v3 → v4 passa a manter a Partida (só os degraus saem).
- v4 → v5 adiciona `start` e `current` vazios. Planos que já foram salvos em v4 perderam a Partida e precisam dela preenchida de novo.

### Critérios de aceite
- [x] Dado um KR com Piso e Target mas sem Partida, então ele fica incompleto com "preencher a partida".
- [x] Dado Partida 3.500 e Target 3.000 (aumentar), então fica incompleto com "a partida já atinge o target".
- [x] Dado Piso 1.000, Target 3.000, Stretch 5.000, Moonshot 10.000, quando o Atual é 400 / 1.000 / 3.000 / 6.000 / 10.000, então aparece Não atingido / Atingimento mínimo / Atingido / Superado / Extraordinário.
- [x] Dado um KR com nota, quando mudo o Atual, então a nota continua; quando mudo a Partida, então a nota zera.
- [x] Dado um estado v3 com partida 0, quando carrega, então a Partida continua 0; dado um v4, então Partida e Atual ficam vazios.
- [x] `npm run lint` e `npm run build` passam.

### Tarefas
- [x] 5. Schema v5, migração v4 → v5 e v3 → v4 mantendo a Partida.
- [x] 6. Regras da Partida, nível alcançado e textos em `okr.ts`.
- [x] 7. Partida e Atual no editor; progresso nos Objetivos e no Resumo.

## Perguntas abertas
- Nenhuma no momento.
