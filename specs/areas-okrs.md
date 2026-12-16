# Áreas da vida: objetivos e KRs por área

Status: concluída

## Problema
Fora dos Big 3, as metas do ano viviam numa planilha: uma coluna por área (identidades como "atleta", "investidor", "profissional") e uma lista longa de metas soltas em cada uma. Algumas eram resultados, outras eram tarefas ou desejos vagos, sem um objetivo que as ligasse. O volume era alto (mais de 150 metas ativas) e cerca de um terço terminou o ano em zero. Prefixos como "Projeto X: …" já agrupavam metas dentro de uma área, mas sem que esse agrupamento tivesse nome ou intenção.

## Objetivo
Cadastrar as áreas da vida como tags e, em cada área, objetivos com 1 a 3 KRs, com o mesmo rigor dos Big 3 (resultado e não tarefa, SMART, confiança), mantendo a escada de alvos que já funcionava na planilha.

## Escopo
- Etapa 6 — **Áreas**: criar, editar, reordenar e excluir as áreas (nome, descrição e grupo opcional), com criação rápida colando uma lista. Escolher em qual área mora cada objetivo dos Big 3.
- Etapa 7 — **Objetivos por área**: para cada área, objetivos com 1 a 3 KRs e nota de confiança por KR. Os Big 3 aparecem na área deles com ★.
- **Escada de alvos** (degraus) nos KRs numéricos, para Big 3 e áreas.
- Aviso de volume: a partir do 4º objetivo numa área, e um total de objetivos e KRs do ano visível.
- Resumo com a seção de áreas.
- Migração v2 → v3 sem perder nada.

## Fora de escopo
- **Acompanhamento** (próxima spec): check-in mensal, nota de 0 a 5 com as descrições da planilha, registro de evidências, pausar meta ("fora de temporada"), histórico por mês, desempenho por área e geral.
- Importar a planilha para dentro do app.
- Mover objetivos entre áreas depois de criados (dá para excluir e recriar; mover entra no acompanhamento).
- Qualquer conteúdo pessoal da planilha no repositório (ele é público): exemplos na interface são genéricos.

## Comportamento

### Navegação
- Etapas passam a ser 7: Fogão → Roda da Vida → Prioridades → Big 3 → Teste de realidade → **Áreas** → **Objetivos** → Resumo.
- `/onboarding/areas` e `/onboarding/objetivos`. Mesmas regras de antes: só abre se as anteriores estiverem completas, e `/` leva à primeira incompleta.
- Concluir o Teste de realidade agora leva às Áreas.

### Etapa 6 — Áreas
- Texto de apoio: áreas são as frentes da sua vida, pensadas como identidade ("Evolução como…"). São independentes das áreas da Roda da Vida.
- Cada área tem: **nome** (obrigatório e único), **descrição** (opcional, ex.: "Evolução como atleta amador") e **grupo** (opcional, texto livre com sugestões dos grupos já usados, ex.: Projetos, Interpessoais, Mentais, Profissionais).
- Ações: adicionar, editar no lugar, reordenar (subir e descer) e excluir. Excluir uma área com objetivos pede confirmação dizendo quantos objetivos e KRs vão junto. Se ela era a área de um Big 3, esse Big 3 fica sem área.
- **Uma por vez** é o modo padrão ao abrir a etapa. **Colar lista** (na outra aba): um campo onde cada linha vira uma área, no formato `Nome` ou `Nome — descrição`. Nomes repetidos são ignorados, com aviso.
- **Onde moram os Big 3**: para cada objetivo dos Big 3, um seletor com as áreas cadastradas.
- Lista agrupada por grupo quando houver grupos; as áreas sem grupo ficam por último.
- Completa quando: existe pelo menos 1 área e os 3 Big 3 têm área.

### Etapa 7 — Objetivos por área
- Uma seção por área, na ordem da etapa anterior, com nome, descrição, grupo e contadores (objetivos, KRs, confiança baixa). As seções podem ser recolhidas.
- Dentro da área:
  - Os **Big 3** daquela área aparecem primeiro, com ★, em modo leitura, e um link para editar na etapa Big 3.
  - **Objetivos da área**: adicionar, editar e remover. Cada um tem título (qualitativo) e de 1 a 3 KRs, no mesmo editor dos Big 3 (resultado, tipo, métrica, degraus, prazo, SMART e aviso de tarefa).
  - Cada KR tem a régua de **confiança 0–10** ("…mesmo num mês ruim?"). Nota até 6 fica sinalizada com "Considere reduzir este KR", sem bloquear.
  - **Sem objetivos em 2027**: botão para marcar a área como deliberadamente vazia (fogo apagado de propósito). Isso conta como completa e pode ser desfeito.
- **Aviso de volume** (sem bloquear): a partir do 4º objetivo da área, "Muitas frentes numa área só costumam virar metas esquecidas. Quais destas são mesmo para 2027?".
- Painel fixo no topo (ou na lateral, em tela larga): total de objetivos e de KRs no ano (Big 3 + áreas), quantos KRs estão com confiança baixa e quantas áreas faltam.
- Completa quando: toda área tem pelo menos 1 objetivo completo (ou foi marcada como vazia, ou abriga um dos Big 3), todo objetivo de área tem título e KRs completos, e todo KR de área tem nota de confiança. Sem nenhuma área cadastrada, a etapa não conta como completa.

### Escada de alvos (degraus)
- Em KRs numéricos, "Adicionar degraus" abre até 4 valores intermediários entre a partida e o alvo. O alvo continua sendo o último degrau.
- Os degraus precisam ir na direção do alvo, em ordem estrita, e estar entre a partida e o alvo. Fora disso, o KR fica incompleto com o motivo.
- Exibição: "0 → 4 → 6 → 8 → 10 → 12 sessões" (a partida mais apagada).
- Vale também para os Big 3. Editar degraus não zera a nota de confiança (o alvo final não muda).

### Resumo
- Nova seção **Áreas**, depois dos Big 3: cada área com seus objetivos (★ para Big 3), o número de KRs e a confiança média. As áreas vazias de propósito aparecem como "fora de 2027".

## Dados

```ts
type LifeArea = {
  id: string;
  name: string;            // único, sem diferenciar maiúsculas
  description: string;
  group: string;           // "" = sem grupo
  emptyByChoice: boolean;  // "sem objetivos em 2027"
};

type AreaObjective = {
  id: string;
  areaId: string;
  title: string;
  keyResults: KeyResult[]; // 1 a 3, mesmo tipo dos Big 3
};

// KeyResult ganha:
steps: number[];           // 0 a 4 degraus intermediários (numérico)

// Objective (Big 3) ganha:
areaId: string | null;

// OnboardingState passa a schemaVersion: 3, com:
lifeAreas: {
  list: LifeArea[];
  objectives: AreaObjective[];
};
```

Migração v2 → v3: `steps: []` em todo KR, `areaId: null` nos Big 3, `lifeAreas: { list: [], objectives: [] }`. A cadeia v1 → v2 → v3 continua funcionando na importação.

## Critérios de aceite
- [x] Dado o Teste de realidade concluído, quando clico em Concluir, então vou para `/onboarding/areas`.
- [x] Dado dados salvos em v2, quando abro o app, então nada se perde e o app me leva às Áreas.
- [x] Dado que abro a etapa Áreas, então o modo "Uma por vez" vem selecionado, mesmo sem nenhuma área; "Colar lista" fica na outra aba.
- [x] Dado que colo 4 linhas (uma repetida, uma com " — descrição"), então são criadas 3 áreas, a descrição é preenchida e aparece um aviso sobre a repetida.
- [x] Dado duas áreas, quando tento renomear uma com o nome da outra, então aparece um erro e o nome não muda.
- [x] Dado áreas com grupos, então a lista aparece agrupada e as sem grupo ficam por último.
- [x] Dado uma área com 2 objetivos, quando a excluo, então a confirmação cita "2 objetivos" e o número de KRs; ao confirmar, tudo some, e um Big 3 que estava nela fica sem área.
- [x] Dado os 3 Big 3 com área escolhida e pelo menos 1 área, então consigo avançar; sem isso, o rodapé diz o que falta.
- [x] Dado a etapa Objetivos, então cada Big 3 aparece com ★ na área escolhida, em modo leitura e com link para editar.
- [x] Dado um objetivo de área, então consigo ter de 1 a 3 KRs, com o mesmo editor dos Big 3.
- [x] Dado um KR de área com nota 5, então ele aparece sinalizado, mas a etapa pode ser concluída.
- [x] Dado uma área com 4 objetivos, então aparece o aviso de volume.
- [x] Dado uma área marcada como "sem objetivos em 2027", então ela conta como completa; desfazendo, volta a exigir um objetivo.
- [x] Dado um KR numérico 0 → 12 com degraus 4, 6, 8, 10, então a exibição é "0 → 4 → 6 → 8 → 10 → 12"; com degraus 4, 3, então ele fica incompleto com o motivo.
- [x] Dado um Big 3 já testado, quando adiciono degraus, então a nota de confiança dele não zera.
- [x] Dado tudo concluído, então o Resumo mostra as áreas com objetivos, ★ nos Big 3, contagem de KRs e confiança média.
- [x] Exportar e importar devolvem o estado idêntico, e um arquivo v1 ou v2 é migrado.
- [x] Em 375px, as duas etapas novas são utilizáveis, sem rolagem horizontal.
- [x] `npm run lint` e `npm run build` passam, sem avisos do Next no servidor de dev.

## Decisões técnicas
- Mesmo padrão: `StepPage`, `OnboardingGate` na página, store com `updateOnboarding`. Regras puras num `areas.ts`, ações num `areaActions.ts`.
- `KrEditor` ganha os degraus e é reaproveitado nas áreas, com a régua de confiança embutida no modo "área" (sem a obrigação de ajustar).
- A régua de confiança sai de `RealidadeStep` para um componente compartilhado.
- `migrate()` vira uma cadeia por versão (1 → 2 → 3).
- O cabeçalho com 7 etapas mostra os nomes só em telas bem largas (`xl`; o da atual a partir de tablet). No celular, os marcadores quebram em duas linhas.
- O nome de uma área é salvo ao sair do campo (ou com Enter); se estiver vazio ou repetido, volta ao anterior. Salvar a cada tecla gravaria prefixos intermediários.
- Uma área que abriga um Big 3 já conta como completa na etapa Objetivos, e o botão "Sem objetivos em 2027" só aparece em áreas sem objetivos e sem Big 3.
- `objectiveIssues` em `okr.ts` passou a aceitar qualquer objetivo com título e KRs (Big 3 ou área).

## Tarefas
- [x] 1. Schema v3, migração em cadeia, degraus no KR (validação e exibição) e regras de áreas em `areas.ts`.
- [x] 2. Navegação com 7 etapas e Realidade → Áreas.
- [x] 3. Degraus no `KrEditor` e régua de confiança compartilhada.
- [x] 4. Etapa Áreas: CRUD, colar lista, grupos, reordenar, excluir com confirmação, área dos Big 3.
- [x] 5. Etapa Objetivos: seções por área, Big 3 ★, objetivos com KRs e confiança, área vazia, aviso de volume, painel de totais.
- [x] 6. Resumo com a seção de áreas.
- [x] 7. Passada de mobile/acessibilidade e checagem dos critérios no navegador.

## Perguntas abertas
- O limite de 4 degraus intermediários (5 com o alvo, como na escada de 5 níveis da planilha) é suficiente? Algumas escadas da planilha tinham 6 ou 7 valores.
- Para o acompanhamento: cada degrau alcançado vira automaticamente um nível da nota 0–5, ou a nota continua manual com os degraus como referência?
