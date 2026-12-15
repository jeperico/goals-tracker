# Big 3: OKRs dos focos de 2027 e teste de realidade

Status: concluída

## Problema
O onboarding termina com as 3 áreas de foco, mas sem dizer o que significa ter sucesso nelas. Metas vagas ("cuidar da saúde") ou que são tarefas ("ir à academia") não dá para medir, e metas otimistas demais quebram no primeiro mês difícil.

## Objetivo
Transformar cada uma das 3 áreas de foco em um OKR (1 objetivo + 1 a 3 KRs SMART) e passar cada KR por um teste de realidade, com uma nota de confiança de 0 a 10, até todos ficarem realistas.

## Escopo
- Etapa 4 — **Big 3**: para cada área de foco (posições 1–3 das Prioridades), um objetivo e de 1 a 3 KRs com campos SMART.
- Etapa 5 — **Teste de realidade**: nota de confiança de 0 a 10 para cada KR; KRs com nota até 6 precisam ser ajustados ou justificados.
- Resumo passa a mostrar os Big 3 com KRs e confiança.
- Migração dos dados já salvos (schema v1 → v2), sem perder nada.

## Fora de escopo
- Áreas e KRs extras (a "lista do Excel"): spec própria, depois da análise do Excel.
- Acompanhamento do progresso ao longo do ano (valor atual, desempenho individual e geral): spec própria. Os dados desta spec já guardam partida, alvo e prazo para isso.
- Tarefas, hábitos ou planos de ação ligados aos KRs.
- Formas diferentes de medir cada meta, além de numérica e marco.

## Comportamento

### Navegação
- Etapas passam a ser 5: Fogão → Roda da Vida → Prioridades → **Big 3** → **Teste de realidade** → Resumo.
- `/onboarding/big3` e `/onboarding/realidade`. A mesma regra de antes: só abre uma etapa se as anteriores estiverem completas, e `/` leva para a primeira incompleta.
- Concluir as Prioridades agora leva para o Big 3, não para o Resumo.

### Etapa 4 — Big 3
- Um bloco por área de foco, na ordem das Prioridades (1, 2, 3). Cada bloco mostra o contexto da área: nota atual → desejada na Roda e os critérios marcados.
- **Objetivo**: uma frase qualitativa, o "aonde eu quero chegar" (ex.: "Ter energia para viver 2027 inteiro"). Dica na tela: sem números aqui, os números ficam nos KRs.
- **KRs**: começa com 1, dá para adicionar até 3 e remover (mínimo 1). Cada KR tem:
  - **Resultado** (texto): o que estará verdadeiro quando der certo. Ex.: "Correr 5 km sem parar".
  - **Tipo**: *Numérico* (partida → alvo, com unidade; ex.: 0 → 5 km, 82 → 75 kg) ou *Marco* (feito/não feito; ex.: "Tirar a certificação AWS").
  - **Prazo**: data dentro de 2027; o padrão é 31/12/2027.
  - **Checklist SMART**: *Mensurável* e *Temporal* aparecem marcados sozinhos quando a métrica e o prazo estão preenchidos. *Específico*, *Atingível* e *Relevante* você marca, cada um com uma pergunta curta de apoio.
- **Detector de tarefa** (aviso, sem bloquear): se o texto parece tarefa ou hábito (começa com verbos como "ir", "fazer", "treinar", "estudar", "praticar", ou fala em frequência como "toda semana", "x vezes por semana", "todo dia"), aparece: "Isso parece uma tarefa. Que resultado ela produz?" com um exemplo (academia → correr 5 km).
- Numérico exige partida ≠ alvo. A direção (aumentar ou reduzir) vem da comparação e aparece escrita ("reduzir de 82 para 75 kg").
- Se as Prioridades mudarem e uma área com OKR sair do top 3, o OKR dela não é apagado: aparece um aviso com a opção de descartá-lo ou voltar às Prioridades. A nova área de foco aparece vazia.
- Completa quando: os 3 objetivos têm texto e cada um tem de 1 a 3 KRs completos (resultado, tipo, métrica válida se numérico, prazo e os 5 critérios SMART marcados).

### Etapa 5 — Teste de realidade
- Lista todos os KRs dos Big 3, agrupados por objetivo.
- Para cada KR, a pergunta: *"De 0 a 10, quão confiante eu estou de que consigo isso mesmo num mês ruim?"* A nota é escolhida numa régua de 0 a 10 (botões).
- **7 a 10**: pode seguir (marcado em verde).
- **0 a 6**: o KR abre para edição com a mensagem "Reduza a meta até ela caber num mês ruim": alvo, prazo e texto ficam editáveis ali mesmo. Ao salvar a edição, a nota é zerada e a pergunta volta para esse KR.
- Alternativa para o 0–6: "Manter assim mesmo", que exige uma justificativa em texto.
- A primeira nota dada a cada KR fica guardada, e o card mostra a evolução (ex.: "5 → 8 depois do ajuste").
- Editar um KR na etapa Big 3 depois do teste também zera a nota dele, e o teste volta a ficar pendente.
- Completa quando: todo KR tem nota ≥ 7, ou nota ≤ 6 com justificativa preenchida.

### Resumo
- Nova seção no topo, "Big 3": cada objetivo com seus KRs (resultado, métrica, prazo e confiança), na ordem das Prioridades.

## Dados

```ts
type KeyResult = {
  id: string;                   // uuid
  title: string;                // o resultado
  kind: "numeric" | "milestone";
  unit: string;                 // numérico: "km", "kg", "livros"…
  start: number | null;         // numérico
  target: number | null;        // numérico
  deadline: string;             // YYYY-MM-DD, dentro de 2027
  smart: { specific: boolean; achievable: boolean; relevant: boolean };
  confidence: number | null;    // 0–10, teste de realidade
  firstConfidence: number | null;
  lowConfidenceNote: string;    // justificativa para manter com nota ≤ 6
};

type Objective = {
  area: AreaId;
  title: string;
  keyResults: KeyResult[];      // 1 a 3
};

// OnboardingState passa a schemaVersion: 2, com:
big3: {
  objectives: Partial<Record<AreaId, Objective>>;  // por área, para sobreviver a mudanças de prioridade
};
```

Migração v1 → v2: adiciona `big3: { objectives: {} }` e marca `schemaVersion: 2`. A importação de JSON aceita v1 e v2.

## Critérios de aceite
- [x] Dado o onboarding com as Prioridades concluídas, quando clico em Concluir, então vou para `/onboarding/big3`, com um bloco para cada uma das 3 áreas de foco, na ordem.
- [x] Dado dados salvos na versão anterior (v1), quando abro o app, então tudo continua lá e o app me leva ao Big 3.
- [x] Dado um bloco do Big 3, quando adiciono KRs, então consigo ter no máximo 3 e no mínimo 1.
- [x] Dado um KR numérico com partida 82 e alvo 75 kg, então a tela mostra "reduzir de 82 para 75 kg" e o critério Mensurável aparece marcado.
- [x] Dado um KR com partida igual ao alvo, então ele aparece como incompleto, com o motivo.
- [x] Dado um KR com texto "Ir à academia 3x por semana", então aparece o aviso de que parece tarefa, e ainda consigo salvar.
- [x] Dado um prazo fora de 2027, então o KR aparece como incompleto.
- [x] Dado os 3 objetivos completos, quando avanço, então vou para o Teste de realidade com todos os KRs listados.
- [x] Dado um KR com nota 5, então ele abre para edição; ao reduzir o alvo e salvar, a nota zera e a pergunta volta; ao dar 8, o card mostra "5 → 8".
- [x] Dado um KR com nota 4 e "Manter assim mesmo" sem justificativa, então não consigo concluir; com a justificativa preenchida, consigo.
- [x] Dado o teste concluído, quando edito o alvo de um KR na etapa Big 3, então a nota dele zera e `/` me leva de volta ao Teste de realidade.
- [x] Dado que troco a ordem das Prioridades e uma área com OKR sai do top 3, então o Big 3 mostra o aviso com as opções de descartar ou voltar, e a nova área aparece vazia.
- [x] Dado tudo concluído, então o Resumo mostra os Big 3 com KRs, métricas, prazos e confiança.
- [x] Exportar e importar continuam devolvendo o estado idêntico, inclusive importando um arquivo v1.
- [x] Em 375px, as duas etapas novas são utilizáveis.
- [x] `npm run lint` e `npm run build` passam, sem avisos do Next no servidor de dev.

## Decisões técnicas
- Mesmo padrão das etapas atuais: `StepPage`, `OnboardingGate` na página, store com `updateOnboarding`.
- `schemaVersion` passa a ser 2. A função `migrate()` em `schema.ts` leva dados v1 para v2 antes da validação, dentro de `parseState`, então o localStorage e a importação usam o mesmo caminho.
- `id` dos KRs com `crypto.randomUUID()`.
- Detector de tarefa: uma função pura em `okr.ts` (lista de verbos e padrões de frequência), fácil de ajustar.
- Regras puras (completude, SMART, métrica, status de confiança, zerar a nota ao editar) em `okr.ts`; ações de estado em `okrActions.ts`.
- Campo numérico próprio (`NumberField`) que aceita vírgula decimal e não apaga o texto no meio da digitação.
- No Teste de realidade, o ajuste é feito num rascunho local e só é gravado em "Salvar ajuste"; editar ao vivo zeraria a nota no primeiro caractere.
- O botão das Prioridades passou a se chamar "Confirmar ordem". O rodapé de cada etapa mostra só os nomes das áreas pendentes; o detalhe fica em cada bloco.
- No cabeçalho, com 5 etapas, os nomes só aparecem em telas largas (o da etapa atual aparece a partir de tablet).
- Datas como string `YYYY-MM-DD` com `<input type="date">` (min/max dentro de 2027), sem lib de datas.

## Tarefas
- [x] 1. Schema v2, migração v1 → v2, tipos de OKR e regras (completude, direção, detector de tarefa) em `okr.ts`.
- [x] 2. Navegação com 5 etapas (catálogo, progresso, redirecionamentos, Prioridades → Big 3).
- [x] 3. Etapa Big 3: blocos por área, objetivo, editor de KR (tipos, métrica, prazo, SMART, aviso de tarefa), áreas fora do foco.
- [x] 4. Etapa Teste de realidade: régua 0–10, edição inline para notas ≤ 6, justificativa, evolução da nota, zerar a nota ao editar.
- [x] 5. Resumo com a seção Big 3.
- [x] 6. Passada de mobile/acessibilidade e checagem dos critérios no navegador.

## Perguntas abertas
- "Mês ruim" é a melhor moldura para a pergunta de confiança? Você mencionou semana, mês ou ano; escolhi mês porque a maioria dos KRs é anual.
- A lista de verbos do detector de tarefa vai precisar de ajuste com o uso real; começo com uma lista curta.
