# Carrossel de Instagram LInA — Progresso da implementação

**Última atualização:** 2026-12-17. Branch `instagram/03-vectorcraft`; subplano 03 com 4 de 5 tarefas, aguardando o dono.

Índice: [`README.md`](README.md).

## Como atualizar este arquivo

1. Atualizar só depois que o critério de verificação da tarefa passar.
2. Marcar a caixa e anexar o SHA curto e o resultado do review.
3. Atualizar a linha do plano na tabela de resumo.
4. Acrescentar uma linha no changelog.
5. Tarefa abandonada ou adiada: caixa desmarcada e motivo na mesma linha.
6. Nunca marcar um plano como completo com tarefa desmarcada.

## Resumo

`[██░░░░░░░░]` 2 de 9 subplanos completos — total de tarefas ainda não conhecido (03–09 não escritos).

| Plano | Progresso | Tarefas | Status |
| --- | --- | --- | --- |
| 01 — artefato de validação | `[██████████]` | 5/5 | Feito; dono escolheu cor por categoria e capa B; tratamento fechado no rascunho de Bolsas |
| 02 — motor e Bolsas | `[██████████]` | 7/7 | Feito (`5c88c81`..`92410b1`); dono aprovou os dois posts |
| 03 — `.vectorcraft` de Bolsas | `[████████░░]` | 4/5 | Arquivo montado e conferido; falta o OK do dono, a mesclagem e a release `instagram-v0.1.0` |
| 04 — skill e site | `[░░░░░░░░░░]` | — | Não escrito; página Posts de Instagram já feita (`d994f08`) |
| 05 — Eventos | `[░░░░░░░░░░]` | — | Não escrito |
| 06 — Notícias | `[░░░░░░░░░░]` | — | Não escrito |
| 07 — Produção acadêmica | `[░░░░░░░░░░]` | — | Não escrito |
| 08 — Projetos | `[░░░░░░░░░░]` | — | Não escrito |
| 09 — Defesas | `[░░░░░░░░░░]` | — | Não escrito |

## Plano 01 — artefato de validação

`[██████████]` 100% — 5 de 5 tarefas. Verificação: autochecagem nas 8 combinações (local e pacote publicado), contraste WCAG AA. `_aspecto.mjs` não se aplica (só .pptx/.docx).

- [x] **Tarefa 1** — esqueleto, escala, autochecagem e sequência de Eventos — `02a60da`, review aprovado
- [x] **Tarefa 2** — as outras cinco categorias — `859b183`, review aprovado
- [x] **Tarefa 3** — variantes de cor, foto e capa — `e609c8a`, `258db4a`; review aprovado após 1 correção
- [x] **Tarefa 4** — sobreposições e simulação da grade do perfil — `49ea85d`, review aprovado
- [x] **Tarefa 5** — revisão, publicação do artefato, parada para escolha do dono — artefato https://claude.ai/artifact/Dni7ed2WCkB5TqhiiTNE3W (privado)

## Plano 02 — motor e Bolsas

`[██████████]` 100% — 7 de 7 tarefas. Verificação: suíte `node --test 'ferramentas/test/*.test.mjs'` (261 pass); posts Distrito e Fortaleza Eclética gerados pela CLI e aprovados pelo dono.

- [x] **Tarefa 1** — medida de texto e PNG com Outfit — `5c88c81`, review aprovado
- [x] **Tarefa 2** — formulário de Bolsas — `80902f9`, `b3e767b`; review aprovado após 1 correção
- [x] **Tarefa 3** — peças comuns e lâmina final — `99381ce`, `39375bf`; review aprovado após 1 correção
- [x] **Tarefa 4** — capa — `f8511af`, review aprovado (folga de 1 célula no título, decisão do dono)
- [x] **Tarefa 5** — Sobre, Vagas, Cronograma, Inscrição — `0e12104`, `b8906f4`, `7bf1da7`; review aprovado após 2 correções (etiqueta única "links na bio"; Vagas 1 a 4 níveis, grade 2×2 a partir de 3)
- [x] **Tarefa 6** — comandos `iniciar post`, `post`, `conferir` — `92410b1`, review aprovado
- [x] **Tarefa 7** — verificação visual; dono aprovou os dois posts e Vagas com 3 e 4 níveis (2026-12-14)

## Plano 03 — `.vectorcraft` de Bolsas

`[████████░░]` 80% — 4 de 5 tarefas. Verificação: suíte `node --test` (270 pass); 18 pranchetas comparadas ao PNG do gerador (no máximo 0,50% de pixels diferentes); arquivo salvo reaberto (18 pranchetas, 176 textos vivos).

- [x] **Tarefa 1** — SVG das 18 variantes — `b2f7ea6`, review aprovado
- [x] **Tarefa 2** — teste de importação no VectorCraft (feito antes da 1) — `e8d02ba`, [`records/03-importacao.md`](records/03-importacao.md)
- [x] **Tarefa 3** — montagem do `Instagram-Bolsas.vectorcraft` (51 MB, fora do git) — `22155f9`
- [x] **Tarefa 4** — `downloads/instagram.sh` e CHANGELOG — `f0b7532`, review final aprovado
- [ ] **Tarefa 5** — aguardando o dono conferir; depois mesclar na `main` e publicar

## Estado herdado

- Base `8b6c477` (Marca 1.2.1).
- `capitulos/templates/4-redes-sociais.html` existe e diz "Ainda não feito".
- Templates antigos (marca LED) no drive: `Shared drives/LInA_GESTAO/[led]TEMPLATES/INSTAGRAM/`. Só leitura.
- Skill `lina-design-system` não instalada como plugin na máquina do dono (verificado 2026-12-14).

## Ações pendentes do dono

Conferir as pranchetas e os valores de exemplo inventados; autorizar a mesclagem e a release.

## Changelog

- 2026-12-17 — Subplano 03, tarefas 1 a 4. Decisões tomadas na execução: sonda de importação antes do script; PPGAU+D entra como PNG pintado só no script de variantes (o VectorCraft não lê a máscara do SVG); briefs extraídos sem editar o plano; revisão da tarefa 4 junto da final, em `sonnet`.
- 2026-12-14 — Subplano 02 concluído: motor do gerador e Bolsas; dono aprovou os posts e Vagas com 4 níveis.
- 2026-12-14 — Tabela alinhada à ordem do README (Bolsas é o 02, Eventos o 05); 02 escrito e em execução.
- 2026-12-14 — Bolsas: capa enxuta, formulário, seis lâminas e regra de corpo mínimo na spec (`4085e79`); página Posts de Instagram no site e semente sorteada no gerador de padrões (`d994f08`).

- 2026-12-14 — Dono escolheu cor por categoria e capa B; recusou os dois tratamentos de foto (falta nuance: fios, foto de fundo tratada, texturas). Segunda rodada do artefato.
- 2026-12-14 — Tarefa 5 do 01: artefato publicado; parada para o dono.
- 2026-12-14 — Tarefa 4 do 01 concluída (`49ea85d`).
- 2026-12-14 — Tarefa 3 do 01 concluída (`258db4a`).
- 2026-12-14 — Tarefa 2 do 01 concluída (`859b183`).
- 2026-12-14 — Tarefa 1 do 01 concluída (`02a60da`).
- 2026-12-14 — Conjunto criado; spec aprovada; subplano 01 escrito.
