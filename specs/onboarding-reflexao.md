# Onboarding: reflexão antes das metas (Fogão, Roda da Vida, Prioridades)

Status: concluída

## Problema
Hoje as metas vivem num Excel (objetivo + nota 0–5), sem uma reflexão estruturada antes de defini-las. Falta olhar o ano que passou (2026), aceitar que não dá para manter tudo no máximo e escolher onde focar em 2027. Sem isso, as metas viram uma lista longa e genérica.

## Objetivo
Um onboarding em 3 etapas que registra como foi 2026 e o que se quer para 2027, e termina com as 3 áreas de foco e as 4 que vão ficar em fogo baixo, servindo de base para definir as metas depois.

## Escopo
- Etapa 1 — **Fogão de 4 bocas**: intensidade de cada boca em 2026 e a desejada para 2027, e uma reflexão em texto.
- Etapa 2 — **Roda da Vida**: nota atual e nota desejada (0–10) para 10 áreas num diagrama circular interativo, e uma reflexão em texto.
- Etapa 3 — **Prioridades**: ordenar as 10 áreas de 1 a 10 arrastando, marcar 4 critérios por área, e ver o resultado (3 de foco, 4 em fogo baixo).
- Tela de resumo ao concluir.
- Salvamento automático no navegador, retomando de onde parou.
- Exportar/importar os dados em JSON.

## Fora de escopo
- Definição das metas em si (próxima spec).
- Acompanhamento ao longo do ano.
- Banco de dados, login, multiusuário, sincronização entre dispositivos.
- Histórico de vários anos (o modelo de dados já guarda o ano, mas não há UI para comparar anos).

## Comportamento

### Navegação geral
- Rotas: `/onboarding/fogao` → `/onboarding/roda` → `/onboarding/prioridades` → `/onboarding/resumo`.
- `/` manda para a primeira etapa incompleta, ou para o resumo se tudo estiver concluído.
- Indicador de progresso no topo (etapa X de 3) com voltar/avançar. Dá para voltar e editar etapas já feitas, sem perder nada.
- "Avançar" fica desabilitado até a etapa estar completa; o que falta é dito na tela.
- Toda alteração salva na hora (localStorage). Recarregar a página mantém tudo.
- Enquanto o estado salvo é lido no carregamento, mostra um esqueleto da tela, sem piscar valores vazios.
- Se o JSON salvo estiver corrompido ou numa versão incompatível: aviso, com opção de exportar o conteúdo bruto e recomeçar.

### Etapa 1 — Fogão
- 4 bocas: **Família, Amigos, Saúde, Trabalho**.
- 4 intensidades: **Alto, Médio, Baixo, Apagado**, mostradas como chama de tamanho/cor diferentes.
- Para cada boca, escolher a intensidade de **2026** (como foi) e a de **2027** (o que desejo). Visual de fogão, com as 4 bocas lado a lado, e alternância ou comparação clara entre 2026 e 2027.
- Aviso sem bloquear, em 2027: se houver **mais de 2 bocas no Alto**, ou **nenhuma em Baixo/Apagado**, mostra uma mensagem lembrando que algo precisa ceder. Dá para avançar mesmo assim.
- Campo de texto: *"Qual boca eu deixei apagar sem perceber em 2026?"*
- Completa quando: as 8 intensidades estão escolhidas e o texto não está vazio.

### Etapa 2 — Roda da Vida
- 10 áreas, nesta ordem no círculo: Saúde e disposição; Desenvolvimento intelectual; Equilíbrio emocional; Realização e propósito; Recursos financeiros; Família; Relacionamento amoroso; Vida social; Criatividade, hobbies e diversão; Plenitude e felicidade.
- Círculo em 10 fatias, com 10 anéis (0 no centro, 10 na borda).
- Duas camadas por fatia: **atual** (preenchida do centro até a nota) e **desejada** (contorno/hachura até a nota). Um seletor alterna qual camada está sendo editada.
- Clicar ou arrastar dentro de uma fatia define a nota pelo anel. Também dá para editar pelo teclado (focar a fatia; setas mudam a nota) e por uma lista ao lado com os valores numéricos.
- Desejada menor que atual é permitida (você pode aceitar baixar uma área), e aparece com destaque discreto.
- Campo de texto: *"Qual setor, se melhorasse, faria os outros melhorarem junto?"*
- Completa quando: as 20 notas estão definidas e o texto não está vazio.

### Etapa 3 — Prioridades
- Lista com as 10 áreas, numeradas de 1 a 10, reordenável por arrastar e soltar (mouse e toque) e por teclado (botões subir/descer).
- Ordem inicial, na primeira visita: decrescente pelo gap (desejada − atual) da Roda. Depois disso, vale a ordem do usuário.
- Cada item mostra a nota atual → desejada e 4 checkboxes:
  - **Gap**: a distância até a nota que eu quero é grande.
  - **Alavanca**: melhorar esse setor puxa os outros.
  - **Momento**: faz sentido para a fase que eu quero viver em 2027.
  - **Vontade**: eu quero isso de verdade (não é só "achar que deveria").
- Na primeira visita, **Gap** vem pré-marcado quando o gap é ≥ 3. Pode desmarcar.
- Zonas visuais na lista: posições **1–3 = Foco 2027**, **4–6 = Manutenção**, **7–10 = Fogo baixo**. As zonas se atualizam ao arrastar.
- Sinal leve (sem bloquear) quando um item de Foco já tem algum critério marcado mas não tem **Vontade**, ou quando um item com os 4 critérios está em Fogo baixo. (Itens ainda sem nenhum critério marcado não recebem aviso, para não poluir a primeira visita.)
- Completa quando: o usuário confirma a ordem (botão "Concluir"). Os checkboxes são opcionais.

### Resumo
- Mostra: o fogão 2026 → 2027, a roda (as duas camadas), as 3 áreas de foco, as 4 de fogo baixo e as duas reflexões em texto.
- Botões: editar qualquer etapa, exportar JSON.

### Exportar/importar
- Ficam num rodapé presente em todas as telas do onboarding (inclusive na tela de dados corrompidos), para dar para restaurar um backup mesmo com o navegador limpo.
- Exportar baixa `goals-tracker-onboarding-2027.json`.
- Importar mantém o arquivo exatamente como veio (inclusive `updatedAt`).
- Importar pede confirmação antes de sobrescrever o estado atual e valida o formato. Se o arquivo for inválido, mostra o erro e não altera nada.

## Dados

```ts
type Flame = "alto" | "medio" | "baixo" | "apagado";
type BurnerId = "familia" | "amigos" | "saude" | "trabalho";
type AreaId =
  | "saude" | "intelectual" | "emocional" | "proposito" | "financeiro"
  | "familia" | "amoroso" | "social" | "criatividade" | "plenitude";

interface OnboardingState {
  schemaVersion: 1;
  year: 2027;                // ano planejado; o anterior é year - 1
  updatedAt: string;         // ISO
  stove: {
    burners: Record<BurnerId, { past: Flame | null; next: Flame | null }>;
    reflection: string;      // "qual boca deixei apagar sem perceber"
  };
  wheel: {
    scores: Record<AreaId, { current: number | null; desired: number | null }>; // 0–10 inteiros
    reflection: string;      // "qual setor puxaria os outros"
  };
  priorities: {
    order: AreaId[] | null;  // null = ainda não visitou; inicializa pelo gap
    flags: Record<AreaId, { gap: boolean; alavanca: boolean; momento: boolean; vontade: boolean }>;
    confirmedAt: string | null;
  };
}
```

Derivados (não salvos): etapa atual, conclusão de cada etapa, áreas de foco (`order[0..2]`), manutenção (`order[3..5]`) e fogo baixo (`order[6..9]`).

## Critérios de aceite
- [x] Dado o app sem dados salvos, quando abro `/`, então vou para `/onboarding/fogao`.
- [x] Dado que escolhi as 8 intensidades e escrevi a reflexão, quando clico em Avançar, então vou para a Roda; antes disso, o botão fica desabilitado e a tela diz o que falta.
- [x] Dado o Fogão 2027 com 3 bocas no Alto, então aparece o aviso, e ainda consigo avançar.
- [x] Dado o Fogão 2027 com todas as bocas em Alto/Médio, então aparece o aviso de que nenhuma boca vai ceder.
- [x] Dado a Roda, quando clico no 7º anel da fatia "Recursos financeiros" com a camada "atual" ativa, então a nota atual dessa área vira 7 e a fatia fica preenchida até o anel 7.
- [x] Dado uma fatia focada pelo teclado, quando aperto seta para cima/baixo, então a nota da camada ativa sobe/desce 1, entre 0 e 10.
- [x] Dado que preenchi tudo e recarrego a página em qualquer etapa, então todos os valores continuam lá.
- [x] Dado a primeira visita a Prioridades, então a lista vem ordenada por gap decrescente, e as áreas com gap ≥ 3 vêm com Gap marcado.
- [x] Dado a lista de prioridades, quando arrasto uma área da posição 8 para a 2, então ela passa a ser Foco e a área que estava na 3 vai para Manutenção.
- [x] Dado a lista de prioridades, quando uso só o teclado, então consigo reordenar e marcar os checkboxes.
- [x] Dado que concluí as 3 etapas, quando abro `/`, então vou para o resumo, que mostra as 3 áreas de foco e as 4 de fogo baixo, na ordem que escolhi.
- [x] Dado que exporto o JSON, limpo o localStorage e importo o arquivo, então o estado volta idêntico.
- [x] Dado um arquivo JSON inválido na importação, então vejo um erro e nada do estado atual muda.
- [x] Em largura de 375px, as 3 etapas são utilizáveis (roda legível, arrastar funcionando no toque).
- [x] `npm run lint` e `npm run build` passam.

## Decisões técnicas
- Telas como Client Components (estado no navegador). As páginas em `app/onboarding/*` são finas e importam componentes de `src/features/onboarding/`.
- Persistência atrás de uma interface `OnboardingRepository` (`load`, `save`), com implementação `localStorageRepository`. Trocar por banco depois mexe só nesse arquivo.
- Estado num único store com `useSyncExternalStore` sobre o repositório, sem lib de estado.
- Validação do JSON (localStorage e importação) com `zod`, com `schemaVersion` para migrações futuras.
- Roda da Vida em SVG feito à mão (sem lib de gráfico): cada fatia é um `path`, e a nota vem da distância do ponteiro ao centro. Pointer events cobrem mouse e toque.
- Arrastar e soltar com `@dnd-kit/sortable`, que já cobre toque e teclado.
- Rótulos, ordem das áreas e cores das chamas ficam num arquivo de constantes (`src/features/onboarding/catalog.ts`).
- Antes de usar APIs de roteamento/redirect, consultar `node_modules/next/dist/docs/` (Next 16.5).
- O layout `app/onboarding/layout.tsx` sempre renderiza `{children}`; o controle de carregando/corrompido (`OnboardingGate`) fica dentro de cada página. Com Cache Components, um layout que omite `{children}` quebra a validação de navegação instantânea (`instant-unrendered-segment`).
- Mensagens de erro do zod em pt-BR (`z.config(ptBR())`).
- Redirects são feitos no cliente (`router.replace`), porque o estado vive no localStorage; todas as rotas são estáticas.

## Tarefas
- [x] 1. Catálogo (áreas, bocas, intensidades), tipos, schema zod e repositório localStorage com store.
- [x] 2. Layout do onboarding: progresso, voltar/avançar, redirect de `/` para a etapa certa, estado de carregamento.
- [x] 3. Etapa Fogão: UI das 4 bocas, 2026/2027, aviso, reflexão, validação.
- [x] 4. Etapa Roda: SVG interativo (2 camadas, ponteiro + teclado), lista numérica, reflexão, validação.
- [x] 5. Etapa Prioridades: lista ordenável, zonas, checkboxes, ordem e Gap iniciais, sinais leves.
- [x] 6. Resumo, exportar/importar JSON.
- [x] 7. Passada de responsividade/acessibilidade (375px, teclado, contraste claro/escuro) e checagem dos critérios de aceite.

## Perguntas abertas
- As reflexões em texto devem ser obrigatórias para avançar? (Na spec: sim, só não podem estar vazias.)
- Os limites do aviso do Fogão (mais de 2 no Alto; nenhuma em Baixo/Apagado) fazem sentido, ou você prefere outra regra?
- O limiar de "Gap pré-marcado" (≥ 3 pontos) está bom?
- Direção visual: alguma referência de estilo (paleta, clima: aconchegante/minimalista/editorial)? Se não houver, eu proponho uma e mostro antes de aplicar nas 3 telas.
