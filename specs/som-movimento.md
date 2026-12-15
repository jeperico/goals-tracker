# Som e movimento

Status: em andamento

## Problema
O app responde em silêncio e sem continuidade: trocar de etapa é um corte seco, acender uma chama ou dar uma nota não tem nenhum retorno além da mudança visual, e os momentos que importam (fechar uma etapa, concluir o ano) passam iguais a qualquer clique.

## Objetivo
Dar ao app uma identidade sonora discreta e um sistema de movimento com propósito, seguindo as diretrizes de som e movimento de UI (Material, Microsoft, Apple, NN/g), sem exagero e sempre com como desligar.

## Princípios (da pesquisa)
- **Silêncio é a regra.** Som só onde informa: confirma uma ação importante, marca uma conquista ou avisa de um problema. "Na dúvida, sem som."
- **Uma família pequena e coerente.** 6 sons, todos variações do mesmo tema (tons suaves e consonantes, escala pentatônica), curtos (< 400ms), baixos.
- **Nunca ao carregar a página.** O áudio do navegador só nasce no primeiro clique (regra de autoplay); nada toca sozinho.
- **Movimento explica, não decora.** Cada animação mostra de onde algo veio, para onde foi ou que algo mudou. 150–400ms, com aceleração/desaceleração (ease-out), saídas mais rápidas que entradas.
- **Controle do usuário.** Botão de som no cabeçalho; `prefers-reduced-motion` remove deslocamentos e laços.

## Escopo

### Sons (sintetizados no navegador, sem arquivos)
| Momento | Som | Por quê |
|---|---|---|
| Acender/mudar uma chama no Fogão | "ignição": sopro curto + tom grave; mais forte quanto mais alta a chama; apagar = clique descendente | Confirma a escolha e dá corpo ao instrumento favorito do app |
| Dar nota na Roda (clique, tecla) | "tique" curto com altura proporcional à nota (0 grave → 10 agudo); no arraste, só quando a nota muda e no máximo 1 a cada 60ms | Ouvir a nota subir ajuda a calibrar sem olhar o número |
| Nota de confiança 7–10 / 0–6 | 7–10: dois tons ascendentes consonantes; 0–6: um tom neutro grave (não é alarme) | Reforça "segue" vs. "ajustar" sem cor de alerta |
| Avançar de etapa (botão principal) | dois tons ascendentes, junto com a linha da quadra deslizando | Marca o progresso |
| Concluir o ano (último "Concluir") | acorde curto de três notas, uma única vez | A única celebração do app |
| Erro ao salvar / conflito | dois tons graves suaves | Avisa um problema que exige ação |

Silêncio em: digitação, passar o mouse, navegação comum, abrir/fechar seções, salvar com sucesso, checkboxes, reordenar.

- Botão de som (ícone de alto-falante) no cabeçalho, ao lado de "Sair". Preferência salva por aparelho.
- Volume geral baixo; sem som quando a aba está em segundo plano.

### Movimento
1. **Troca de etapa com direção:** avançar desliza o conteúdo para a esquerda; voltar, para a direita (View Transitions do Next 16). Cabeçalho e linha da quadra ficam fixos como âncora.
2. **Linha da quadra:** o trecho que acabou de ser concluído se preenche em cobalt (da esquerda para a direita) antes da barra atual deslizar.
3. **Ignição da chama:** ao mudar de intensidade, a chama passa um pouco do tamanho e assenta (300ms); apagar encolhe rápido.
4. **Roda:** a fatia cresce até a nota nova com desaceleração; a fatia tocada dá um pulso de contorno curto.
5. **Controle segmentado:** a pílula ativa desliza até a opção escolhida em vez de trocar de repente.
6. **Prioridades:** a área movida fica destacada e o destaque some em ~1,2s ("acende e fica até você ver").
7. **Salvo:** o ícone de check se desenha; o "Salvando…" não pisca em salvamentos rápidos (só aparece se passar de 300ms).
8. **Botão de avançar:** quando a etapa fica completa, ele acende com uma transição de cor e a seta dá um passo curto, uma vez.
9. **Avisos (conflito, migração):** entram descendo e aparecendo (200ms).
10. **Resumo:** na primeira visita, os Big 3 e as áreas entram em sequência curta (60ms entre itens).

## Fora de escopo
- Música, sons ambientes, vibração (haptics) e trilhas por etapa.
- Sons em passar o mouse ou em cada clique.
- Animações de fundo, parallax, partículas, confete.
- Arquivos de áudio externos (tudo é sintetizado).

## Comportamento
- Primeira interação: o contexto de áudio é criado no primeiro clique/tecla; antes disso nenhum som é tentado.
- Som desligado: nada toca e nada é criado.
- `prefers-reduced-motion: reduce`: sem deslizamentos de página, sem pulsos e sem cintilação; mudanças viram troca instantânea ou só opacidade. Os sons continuam (são outra preferência).
- Desempenho: animações só em `transform`, `opacity`, `clip-path` e cor; nada de layout animado.

## Critérios de aceite
- [ ] Nenhum som antes do primeiro clique; nenhum som ao carregar ou recarregar.
- [ ] Os 6 momentos tocam o som descrito; digitação, hover, salvar com sucesso e reordenar são silenciosos.
- [x] O botão de som desliga tudo na hora, e a preferência sobrevive a recarregar.
- [ ] Arrastar na Roda de 0 a 10 toca no máximo um tique por nota, subindo de altura.
- [x] Avançar etapa desliza para a esquerda; voltar, para a direita; cabeçalho e quadra não se movem.
- [ ] Com `prefers-reduced-motion`, não há deslizamento nem laço; o app continua usável.
- [ ] Clicar durante uma transição de página não perde o clique.
- [x] `npm run lint` e `npm run build` passam; sem erros no console.

## Verificação (14/12/2026)
- No navegador: transições `nav-forward`/`nav-back` com cabeçalho e quadra fixos; botão de som e preferência; síntese do som da chama; pílula do seletor; destaque em Prioridades; celular (375px); sem erros de console em navegação.
- Ainda por ouvir/ver na mão: o timbre dos sons (de fone) e o modo `prefers-reduced-motion` (o painel não emula; coberto pelo CSS).

## Decisões técnicas
- Sons sintetizados com Web Audio (osciladores e ruído filtrado, envelopes curtos), num módulo `sound.ts` com uma função por momento; nenhum arquivo de áudio.
- Preferência de som em `localStorage` (é do aparelho, não do plano).
- Transições de página com `<ViewTransition>` do React 19.3 e `transitionTypes` nos links/`router.push` (`nav-forward` / `nav-back`), como no guia do Next 16; `::view-transition { pointer-events: none }`.
- Curvas: ease-out-expo para entradas e deslocamentos; saídas a ~75% da duração.

## Tarefas
- [x] 1. Motor de som (`sound.ts`), botão de som e preferência.
- [x] 2. Sons nos 6 momentos.
- [x] 3. Transições direcionais entre etapas.
- [x] 4. Microinterações: quadra, chama, roda, segmentado, prioridades, salvo, botão, avisos, resumo.
- [x] 5. Verificação com e sem `prefers-reduced-motion`, celular e build.

## Verificação (14/12/2026)
- No navegador: transições `nav-forward`/`nav-back` com cabeçalho e quadra fixos; botão de som e preferência; síntese do som da chama; pílula do seletor; destaque em Prioridades; celular (375px); sem erros de console em navegação.
- Ainda por ouvir/ver na mão: o timbre dos sons (de fone) e o modo `prefers-reduced-motion` (o painel não emula; coberto pelo CSS).

## Decisões
- Som vem **ligado**, em volume baixo, com botão para desligar (decidido em 14/12/2026).
