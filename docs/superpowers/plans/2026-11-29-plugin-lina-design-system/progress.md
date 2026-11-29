# Plugin lina-design-system — Progresso da implementação

**Última atualização:** 2026-11-29. Branch `main`, commits locais sem push. Plano 01: 7 tarefas feitas e revisadas; concluído (`655150d..cb04e86`). Plano 02 escrito (6 tarefas), não executado.

Índice: [`README.md`](README.md).

## Como atualizar este arquivo

1. Atualizar só depois que o critério de verificação da tarefa passar.
2. Marcar a caixa e anexar o SHA curto do commit.
3. Atualizar a linha do plano na tabela de resumo.
4. Acrescentar uma linha no changelog, com data absoluta.
5. Tarefa abandonada ou adiada: caixa desmarcada e o motivo na mesma linha.
6. Nunca marcar um plano como completo com tarefa desmarcada.

## Resumo

`[██████████]` 100% — 7 de 7 tarefas escritas.

| Plano | Progresso | Tarefas | Status |
| --- | --- | --- | --- |
| 01 — comando-e-deck | `[██████████]` | 7/7 | Completo em 2026-11-29 |
| 02 — documento | `[░░░░░░░░░░]` | 0/6 | Escrito em 2026-11-29; não iniciado |
| 03 — conferir-e-versao | `[░░░░░░░░░░]` | — | Não escrito. Escrito quando o 02 terminar |
| 04 — plugin | `[░░░░░░░░░░]` | — | Não escrito. Escrito quando o 03 terminar |
| 05 — site | `[░░░░░░░░░░]` | — | Não escrito. Escrito quando o 04 terminar |

## Plano 01 — comando-e-deck

`[██████████]` 100% — 7 de 7 tarefas.

- [x] **Tarefa 1** — linha de base e comparador OOXML (`6bb5f26`)
- [x] **Tarefa 2** — saída em `OUT` e rodapé no `build.js`/`post.py` (`91fecc3`)
- [x] **Tarefa 3** — checagem de distorção em Node (`cff5a5c..f1f0593`)
- [x] **Tarefa 4** — comando e `ambiente` (`fcf4eee..76853c8`)
- [x] **Tarefa 5** — `layouts` lido do gerador (`76b3e76`)
- [x] **Tarefa 6** — `iniciar deck` e exemplo mínimo (`ed5705c`)
- [x] **Tarefa 7** — `deck`: `.pptx`, HTML e PDF (`c4eb88a..1c41788`)

Verificação rodada:
- `node --test 'ferramentas/test/*.test.mjs'`: 129/129 (forma diretório falha no Node 26; usar glob).
- `make.sh` + `node ferramentas/_ooxml.mjs` contra a base: 0 diferenças em `.pptx` e `.potx`; `distorcidas: 0`.
- Exemplo mínimo renderizado (6 slides) e deck HTML aberto no navegador: 6 slides, fontes do LInA.
- Revisão final do conjunto (opus) + onda de correção: `cb04e86`, re-revisão 11/11 resolvidos.
- Verificação final do controlador: suíte 129/129, `make.sh` ok (`distorcidas: 0`, validate PASSED), comparador 0 diferenças em `.pptx` e `.potx`.
- Não testado no Windows de verdade: fica para o job `windows-latest` do plano 04.
- Ledger: [`records/01-comando-e-deck-ledger.md`](records/01-comando-e-deck-ledger.md).

## Estado herdado

- Base: `655150d` (main).
- Apresentação 2.0.2 e documentos 1.0.2 publicados.
- `DECK=arquivo.js node build.js` existe (`templates/apresentacao/potx/build.js:554`), sem exemplo e sem teste.
- Python do sistema pode ser 3.9; checagens com lxml pedem 3.13 (`memoria/python-313-checagens.md`).

## Ações pendentes do dono

1. Push, tags e release no fim do conjunto. Não bloqueia nenhum plano.
2. Teste com agente de fora (Codex ou Antigravity CLI) no plano 04: precisa de alguém com conta. Bloqueia só o fechamento do 04.

## Changelog

- 2026-11-29 — spec aprovada; conjunto criado; plano 01 escrito.
- 2026-11-29 — plano 01: tarefas 1-7 feitas e revisadas (tarefa 7: rodapé do HTML corrigido na revisão).
- 2026-11-29 — plano 01: revisão final do conjunto — 1 crítico (npm sem extensão no Windows) e 4 importantes, corrigidos em `cb04e86`; re-revisão limpa. Plano 01 completo. Ledger: [`records/01-comando-e-deck-ledger.md`](records/01-comando-e-deck-ledger.md).
- 2026-11-29 — plano 02 escrito: [`02-documento.md`](02-documento.md) (6 tarefas).
