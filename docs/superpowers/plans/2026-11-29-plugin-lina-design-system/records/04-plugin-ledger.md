# Plano 04 — ledger de execução

Execução por subagentes (implementador sonnet + revisor por tarefa, revisão final em opus). Commits 6d51171..fc928bc em `main`, sem push. Cópia do ledger local (`.superpowers/sdd/`, ignorado pelo git).


Spec: docs/superpowers/specs/2026-11-29-plugin-lina-design-system.md (Distribuição, Windows, Atualizações, Verificação).
Base: 6d51171 (main).

Ruling: trabalhar direto em `main`, commits locais, sem push — mesmo ruling dos planos 01-03 — se errado, `git branch` + `git reset` move os commits.
Ruling: sem `.agents/plugins/marketplace.json` (spec o lista) — Codex aceita `.claude-plugin/marketplace.json` (testado em cópia) — se errado, um arquivo a mais na Task 1.

## Pre-flight

| Par / tarefa | Produz vs consome | Achado |
|---|---|---|
| T1↔T2 | `plugin.test.mjs` criado na T1, estendido na T2 | sequencial, ok |
| T1↔T5 | manifestos validados no clone | ok |
| T2↔T5 | seção "Comando" da skill pode mudar na T5 | ok, previsto |
| T3↔T4 | T3 mexe `_versao.mjs`/testes de versao; T4 `_ambiente.mjs` | sem arquivo comum |
| T4↔T5 | fumaça e clone limpo | ok |
| T1 | coerente; validate pede CLIs locais (presentes) | |
| T2 | coerente; teste de caminhos regex pode pegar falso positivo (ex.: `templates/apresentacao/potx/make.sh` ok; padrões com `<peso>` excluídos por `<`) | ok |
| T3 | coerente; `LINA_SEM_AVISO` já existe | |
| T4 | coerente; job verde só após push | |
| T5 | depende de conta do dono nas CLIs; remoção no fim | |

Ambiente: claude 2.1.330, codex 0.154.0, agy 1.5.13, pdftoppm, soffice presentes.

## Tarefas
Task 1: BASE 6d51171, implementador sonnet
Task 1: complete (commits 6d51171..aa2a3d7, review clean; 5 menores parked: match sem ?. no teste, description do marketplace não comparada, placeholder minúsculo plugin-vx.y.z no CHANGELOG, mensagem de erro com CHANGELOG vazio, validate avisa falta de description na raiz do marketplace)
Task 2: BASE 2186fea, implementador sonnet
Task 2: review clean (5 menores); fix de 3 menores despachado (comando copiável, URL recursos, CLAUDE.md:102); parked: teste não valida caminhos em blocos de código
Task 2: fix round 1 (3 menores addressed, 09efc8f), re-revisão do controlador ok
Task 2: complete (commits 2186fea..09efc8f, review clean)
Task 3: BASE 6532bf9, implementador sonnet
Task 3: ⚠️ ATUALIZAR conferido pelo controlador contra a tabela — ok
Task 3: complete (commits 6532bf9..23edfd5, review clean; 2 menores parked: agy só no unitário, doesNotMatch frágil)
Task 4: BASE 8143202, implementador sonnet
Task 4: ⚠️ CRLF/SRI: controlador conferiu support.js:1149-1152 — integrity só no src de CDN; recurso local (window.__resources) vai sem integrity — não é defeito
Task 4: complete (commits 8143202..fc09a1d, review clean; menores parked: sem timeout-minutes/permissions no plugin.yml, CI não exercita argumentoCmd, regex sem = , ;, DEP0190 com shell:true, fumaça com pasta reutilizada, choco 3010 não confirmado)
Task 5: BASE 3178283, implementador sonnet
Task 5: complete (commits 3178283..abdcd69; fix 889ee61 conferido pelo controlador; codex/agy sem lina instalado depois). Concerns: sandbox Codex bloqueia npm ci e PDF; deck grava gen/ no plugin; agy avisa AGENTS.md; teste de fora precisou de 'Sim, siga' (skills do dono)
Revisão final (opus) 6d51171..abdcd69: 3 importantes (I1 skill cita gerados ausentes no clone; I2 && no PowerShell 5.1; I3 gen/ e sandbox), menores M1-M6; parked 9 e 11 a corrigir
Final fix wave: BASE abdcd69
Final fix wave: abdcd69..654b18f, re-revisão 9/9 addressed; menor de texto corrigido pelo controlador (fc928bc).
Verificação do controlador: suíte 207/207; claude/agy validate passam (avisos: CLAUDE.md, description do marketplace, README sem linha de instalação, AGENTS.md não carregado pelo agy); fumaça ok em clone limpo (npm ci, pasta ç); PNG p1 do deck e do relatório olhadas.
