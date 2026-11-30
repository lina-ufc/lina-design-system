# Plugin lina-design-system — Progresso da implementação

**Última atualização:** 2026-11-29. Branch `main`, commits locais sem push. Plano 01: 7 tarefas feitas e revisadas; concluído (`655150d..cb04e86`). Plano 02: 6 tarefas feitas e revisadas; concluído (`b4472ca..910974d`). Plano 03: 5 tarefas feitas e revisadas; concluído (`11ea936..315b85b`). Plano 04: 5 tarefas feitas e revisadas; concluído (`aa2a3d7..fc928bc`). Plano 05: 5 tarefas feitas; concluído (`b835cae..` + instalação do GitHub).

Índice: [`README.md`](README.md).

## Como atualizar este arquivo

1. Atualizar só depois que o critério de verificação da tarefa passar.
2. Marcar a caixa e anexar o SHA curto do commit.
3. Atualizar a linha do plano na tabela de resumo.
4. Acrescentar uma linha no changelog, com data absoluta.
5. Tarefa abandonada ou adiada: caixa desmarcada e o motivo na mesma linha.
6. Nunca marcar um plano como completo com tarefa desmarcada.

## Resumo

`[██████████]` 100% — 28 de 28 tarefas escritas (planos 01-05).

| Plano | Progresso | Tarefas | Status |
| --- | --- | --- | --- |
| 01 — comando-e-deck | `[██████████]` | 7/7 | Completo em 2026-11-29 |
| 02 — documento | `[██████████]` | 6/6 | Completo em 2026-11-29 |
| 03 — conferir-e-versao | `[██████████]` | 5/5 | Completo em 2026-11-29 |
| 04 — plugin | `[██████████]` | 5/5 | Completo em 2026-11-29 |
| 05 — site | `[██████████]` | 5/5 | Completo em 2026-11-29 |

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

## Plano 02 — documento

`[██████████]` 100% — 6 de 6 tarefas.

- [x] **Tarefa 1** — `OUT` no gerador Word (`6d4ed32`)
- [x] **Tarefa 2** — gancho `DOC=` e peças, Relatório (`143a341`)
- [x] **Tarefa 3** — Artigo e POP (`5462564..6eeb3ac`)
- [x] **Tarefa 4** — exemplos e `iniciar documento` (`869964c`)
- [x] **Tarefa 5** — `documento`: `.docx` e PDF (`dff2486..7534adc`)
- [x] **Tarefa 6** — `componentes` (`743d21e`)

Verificação rodada:
- Suíte `node --test 'ferramentas/test/*.test.mjs'`: 157/157.
- `make.sh` do Word e do deck + comparador contra as bases: 0 diferenças (comparador agora normaliza fontes ofuscadas).
- `validate.py` passa nos `.docx` gerados; renders dos três exemplos olhados.
- `npm ci` do gerador Word sem `node_modules` testado em cópia: ok.
- Revisão final do conjunto (opus): 5 importantes + menores, corrigidos em `f152daa`; re-revisão limpa.
- Decisão do usuário: Relatório do aluno em 2 colunas, como o modelo (`910974d`); render conferido.
- Verificação final do controlador: suíte 169/169; `make.sh` do Word + comparador 0 nos seis.
- Pendências menores: webp/tiff com rotação EXIF declarado png (`build.js:652`); LibreOffice ignora `keepNext` no equilíbrio de colunas (Word respeita).
- Ledger: [`records/02-documento-ledger.md`](records/02-documento-ledger.md).

## Plano 03 — conferir-e-versao

`[██████████]` 100% — 5 de 5 tarefas.

- [x] **Tarefa 1** — `cores`, `textura` e `imagem` pelo comando (`11ea936`)
- [x] **Tarefa 2** — distorção em `.docx` (`54891df`)
- [x] **Tarefa 3** — `conferir` (`2fdcf32..17a69c7`)
- [x] **Tarefa 4** — `plugin.json` e `versao` (`9a07522`)
- [x] **Tarefa 5** — aviso diário de versão nova (`9404d85`)

Verificação rodada:
- Suíte `node --test 'ferramentas/test/*.test.mjs'`: 197/197, sem rede real.
- `make.sh`: `distorcidas: 0`, validate PASSED.
- `conferir` no exemplo `.pptx`: PNG geradas e olhadas.
- Revisão final (opus): 2 importantes (aviso perdido quando o subcomando trava o laço; arquivo corrompido com pilha) e 4 menores, corrigidos em `315b85b`; re-revisão limpa.
- Decisão: aviso consulta depois do subcomando, não junto (até 2 s a mais, uma vez por dia, com rede lenta).
- Para o plano 04: variável de ambiente de Codex/Antigravity (e `CLAUDECODE`) para `agenteDetectado`; id winget `oschwartz10612.Poppler` e PATH depois da instalação; `rodar` com `shell: true` sem aspas em `.cmd`; teste do caminho wordcraft-cli; testes com programa falso em sh pulam no Windows.
- Ledger: [`records/03-conferir-e-versao-ledger.md`](records/03-conferir-e-versao-ledger.md).

## Plano 04 — plugin

`[██████████]` 100% — 5 de 5 tarefas.

- [x] **Tarefa 1** — manifestos, versão única e `CHANGELOG.md` (`aa2a3d7`)
- [x] **Tarefa 2** — skill `lina-design-system` e `AGENTS.md` (`bc699e5..09efc8f`)
- [x] **Tarefa 3** — detecção do agente e comandos de atualização (`23edfd5`)
- [x] **Tarefa 4** — fumaça e job `windows-latest` (`fc09a1d`; fumaça ok no clone limpo em macOS; job verde pendente do push)
- [x] **Tarefa 5** — instalação real nos três agentes (`889ee61..abdcd69`)

Verificação rodada:
- Suíte `node --test 'ferramentas/test/*.test.mjs'`: 207/207; `plugin.test.mjs` 7/7 também em clone limpo.
- `claude plugin validate .` e `agy plugin validate .` passam (avisos aceitos: `CLAUDE.md` na raiz, marketplace sem `description`, README sem linha de instalação, `AGENTS.md` não carregado pelo agy).
- Fumaça em clone limpo (macOS): `npm ci` na primeira vez, pasta `pasta ç`, cinco saídas; PNG da capa do deck e do relatório olhadas.
- Instalação real (cópia local, não GitHub): Claude Code, Codex e Antigravity instalam, veem a skill e acham o comando. Codex e agy usaram a configuração real do dono (isolada não autentica) e foram removidos e restaurados no fim.
- Teste com agente de fora (Codex): três saídas fora da sandbox; dentro da sandbox padrão o `npm ci` e o PDF falham (skill orienta pedir aprovação).
- Revisão final (opus): 3 importantes (skill citava arquivos gerados; `&&` no PowerShell 5.1; texto sobre `gen/` e sandbox) e menores, corrigidos em `654b18f..fc928bc`; re-revisão limpa.
- Para o plano 05: `deck` grava `gen/` dentro do plugin (mover para tmpdir); sandbox do Codex; aviso do agy sobre `AGENTS.md`; linha de instalação no README.
- Job `Plugin · fumaça` verde no `windows-latest` e no `ubuntu-24.04` (run 46294788334, 2026-11-29). Instalação a partir do GitHub ainda não testada.
- Registro: [`records/04-plugin-instalacao.md`](records/04-plugin-instalacao.md). Ledger: [`records/04-plugin-ledger.md`](records/04-plugin-ledger.md).

## Plano 05 — site

`[██████████]` 100% — 5 de 5 tarefas.

- [x] **Tarefa 1** — seção 12.2 "Para agentes" (`b835cae`)
- [x] **Tarefa 2** — seção 12.3 com a referência do comando (`6c84454`)
- [x] **Tarefa 3** — README, `llms.txt`, skill e `AGENTS.md` apontam para a página (`32e12c5`)
- [x] **Tarefa 4** — `deck` sem escrita no plugin (`f033480`)
- [x] **Tarefa 5** — instalação a partir do GitHub e página publicada (registro: [`records/05-site-instalacao.md`](records/05-site-instalacao.md))

Verificação rodada:
- Suíte `node --test 'ferramentas/test/*.test.mjs'`: 218/218.
- `make.sh`: `distorcidas: 0`, validate PASSED; comparador 0 diferenças em `.pptx` e `.potx`; fumaça em clone limpo `fumaça ok` (Task 4).
- `claude plugin validate .` e `agy plugin validate .` passam com os avisos aceitos (Task 3).
- `python3 sistema.py` sem link quebrado; `recursos.html` servido localmente a 375 px sem rolagem horizontal (blocos `pre` rolam por dentro, focáveis); títulos h2>h3>h4 sem salto.
- Revisão final (opus): 4 importantes de texto e teste (comando sem `node` fora do agente, reabrir PowerShell depois do winget, aprovação em sandbox na skill, winget conferido com `instalacaoJunta`) e 7 menores, corrigidos em `42a5dc5`; re-revisão limpa.
- Skills `design:*` e `humanizer` não invocadas pelos subagentes; critério aplicado à mão e conferência visual do controlador.
- Ledger: [`records/05-site-ledger.md`](records/05-site-ledger.md).

## Estado herdado

- Base: `655150d` (main).
- Apresentação 2.0.2 e documentos 1.0.2 publicados.
- `DECK=arquivo.js node build.js` existe (`templates/apresentacao/potx/build.js:554`), sem exemplo e sem teste.
- Python do sistema pode ser 3.9; checagens com lxml pedem 3.13 (`memoria/python-313-checagens.md`).

## Ações pendentes do dono

1. Push, tags e release no fim do conjunto. Não bloqueia nenhum plano.
2. Push: destrava o job `windows-latest` e a instalação a partir do GitHub (plano 04).

## Changelog

- 2026-11-29 — spec aprovada; conjunto criado; plano 01 escrito.
- 2026-11-29 — plano 01: tarefas 1-7 feitas e revisadas (tarefa 7: rodapé do HTML corrigido na revisão).
- 2026-11-29 — plano 01: revisão final do conjunto — 1 crítico (npm sem extensão no Windows) e 4 importantes, corrigidos em `cb04e86`; re-revisão limpa. Plano 01 completo. Ledger: [`records/01-comando-e-deck-ledger.md`](records/01-comando-e-deck-ledger.md).
- 2026-11-29 — plano 02 escrito: [`02-documento.md`](02-documento.md) (6 tarefas).
- 2026-11-29 — plano 02: tarefas 1-6 feitas e revisadas (`b4472ca..743d21e`).
- 2026-11-29 — plano 02: revisão final — 5 importantes corrigidos (`f152daa`); Relatório do aluno em 2 colunas (`910974d`). Plano 02 completo.
- 2026-11-29 — plano 03 escrito: [`03-conferir-e-versao.md`](03-conferir-e-versao.md) (5 tarefas).
- 2026-11-29 — plano 03: tarefa 1 feita e revisada (`11ea936`).
- 2026-11-29 — plano 03: tarefa 2 feita e revisada (`54891df`).
- 2026-11-29 — plano 03: tarefa 3 feita e revisada; teste sem render corrigido na revisão (`2fdcf32..17a69c7`).
- 2026-11-29 — plano 03: tarefa 4 feita e revisada (`9a07522`).
- 2026-11-29 — plano 03: tarefa 5 feita e revisada (`9404d85`).
- 2026-11-29 — plano 03: revisão final — 2 importantes e 4 menores corrigidos (`315b85b`); re-revisão limpa. Plano 03 completo.
- 2026-11-29 — plano 04 escrito: [`04-plugin.md`](04-plugin.md) (5 tarefas).
- 2026-11-29 — plano 04: tarefa 1 feita e revisada (`aa2a3d7`).
- 2026-11-29 — plano 04: tarefa 2 feita e revisada (`bc699e5..09efc8f`).
- 2026-11-29 — plano 04: tarefa 3 feita e revisada (`23edfd5`).
- 2026-11-29 — plano 04: tarefa 4 feita e revisada (`fc09a1d`); job `windows-latest` só roda depois do push.
- 2026-11-29 — plano 04: tarefa 5 feita (`889ee61..abdcd69`); revisão final — 3 importantes corrigidos (`654b18f..fc928bc`); re-revisão limpa. Plano 04 completo.
- 2026-11-29 — plano 05 escrito: [`05-site.md`](05-site.md) (5 tarefas).
- 2026-11-29 — plano 05: tarefa 1 feita e revisada (`b835cae`).
- 2026-11-29 — plano 05: tarefa 2 feita e revisada (`6c84454`).
- 2026-11-29 — plano 05: tarefa 3 feita e revisada (`32e12c5`).
- 2026-11-29 — plano 05: tarefa 4 feita e revisada (`f033480`).
- 2026-11-29 — plano 05: revisão final — 4 importantes e 7 menores corrigidos (`42a5dc5`); re-revisão limpa. Falta a Task 5 (depois do push).
- 2026-11-29 — plano 05: tarefa 5 — página publicada conferida; instalação do GitHub nos três agentes (0.1.0); relatório real no Claude Code com `.docx` e `.pdf`, plugin intacto. Comando do Claude Code trocado para URL https (atalho clonava por SSH). Plano 05 completo.
- 2026-11-30 — tag `plugin-v0.1.0` e release publicadas (workflow `Release · plugin` verde). Conjunto concluído.
