---
name: spec
description: Use quando o usuário quiser planejar uma feature ou mudança antes de codar (spec-driven). Conduz perguntas, escreve a spec em specs/<slug>.md, lista tarefas e só implementa depois da aprovação.
---

# Fluxo de spec

Siga as etapas em ordem. Não escreva código de produção antes da aprovação da spec.

1. **Entender**: leia `README.md`, `AGENTS.md` e o código relacionado. Faça no máximo 5 perguntas curtas, só as que mudam o resultado. Se o pedido já estiver claro, pule.
2. **Especificar**: copie `specs/TEMPLATE.md` para `specs/<slug>.md` e preencha. Critérios de aceite devem ser verificáveis (comportamento observável, não "ficar bonito").
3. **Aprovar**: mostre um resumo de 5 linhas e peça o OK. Ajuste a spec conforme o retorno.
4. **Tarefas**: quebre em passos pequenos (cada um deve caber em um commit) na seção "Tarefas" da spec.
5. **Implementar**: uma tarefa por vez. Ao concluir, marque `[x]` na spec, rode `npm run lint` e `npm run build`, e confirme os critérios de aceite.
6. **Fechar**: se algo mudou no caminho, atualize a spec para refletir o que foi feito.

Regras:
- Antes de usar APIs do Next.js, consulte `node_modules/next/dist/docs/` (ver `AGENTS.md`).
- Fora de escopo é explícito: não implemente o que está em "Fora de escopo".
- Dúvida que bloqueia vai em "Perguntas abertas", não vira suposição silenciosa.
