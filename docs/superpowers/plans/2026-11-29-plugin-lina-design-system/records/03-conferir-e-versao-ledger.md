# Plano 03 — ledger de execução

Execução por subagentes (implementador sonnet + revisor por tarefa, revisão final em opus). Commits 11ea936..315b85b em `main`, sem push. Cópia do ledger local (`.superpowers/sdd/`, ignorado pelo git).


Spec: docs/superpowers/specs/2026-11-29-plugin-lina-design-system.md (Comando, Windows, Atualizações, Verificação).
Base: c0c2e08 (main).

Ruling: trabalhar direto em `main`, commits locais, sem push — mesmo ruling dos planos 01/02 — se errado, `git branch` + `git reset` move os commits.

## Pre-flight

| Par / tarefa | Produz vs consome | Achado |
|---|---|---|
| T1↔T3↔T4↔T5 | todos mexem `lina-design-system.mjs` (SUBCOMANDOS) | sequencial, ok |
| T2→T3 | `distorcidas(arquivo)` aceita .docx; erro de extensão | ok; conferir trata .pdf antes de chamar |
| T3 | `instalacao('poppler')` em `_ambiente.mjs`; `converterPdf` extraído de `_documento.mjs` | ok; extrair, não duplicar |
| T4→T5 | `versaoPublicada`, `mensagemAtualizacao`, mesmo arquivo de teste | sequencial, ok |
| T5↔T1..T4 | `LINA_SEM_AVISO=1` nos testes que rodam o comando | ok; ponto único |
| T1 | coerente | |
| T2 | coerente | |
| T3 | coerente; testes pulam sem programa | |
| T4 | coerente; agenteDetectado de Codex/Antigravity depende de doc | |
| T5 | coerente | |

Ambiente: pdftoppm, wordcraft-cli, soffice presentes.

## Tarefas
Task 1: BASE c0c2e08, implementador sonnet
Task 1: complete (commits c0c2e08..11ea936, review clean; 4 menores anotados: usoDe sem guarda, spawnSync.error ignorado)
Task 2: BASE db2494a, implementador sonnet
Task 2: complete (commits db2494a..54891df, review clean; menores: FORMATOS sem hasOwn, sem teste EXIF/.DOCX, header/footer docx não checados — parked)
Task 3: BASE d6826ea, implementador sonnet
Task 3: implementador DONE_WITH_CONCERNS (winget id não verificado; --saida mistura PNG antigas; tmp vazia no aviso) — enviado à revisão
Task 3: review Needs fixes — 1 importante (teste "sem render" vazio: pdftoppm na mesma pasta do node no Homebrew)
Task 3: minor (deferred): status de wordcraft-cli info/render não checado (pilha se falhar) — _conferir.mjs:76-77
Task 3: minor (deferred): aviso diz "sem pdftoppm nem wordcraft-cli" quando falta LibreOffice — _conferir.mjs:82
Task 3: minor (deferred): pasta de saída tmp criada vazia no caso de aviso/fail — _conferir.mjs:66-67
Task 3: minor (deferred): --saida reaproveitada lista p-*.png antigos — _conferir.mjs:72
Task 3: minor (deferred): sem teste automatizado do caminho wordcraft-cli; id winget não verificado
Task 3: fix round 1/5 dispatched (2fdcf32..17a69c7)
Task 3: fix round 1/5 (1 addressed, 0 open; commits 2fdcf32..17a69c7)
Task 3: minor (deferred): `bin` local sombreia `bin` do módulo em conferir.test.mjs:84
Task 3: complete (commits d6826ea..17a69c7, review clean after 1 round)
Task 4: BASE cf61fb2, implementador sonnet
Task 4: minor (deferred): doesNotMatch /codex|agy/ sem flag i — versao.test.mjs:187
Task 4: minor (deferred): versaoInstalada lança com pilha se plugin.json faltar — _versao.mjs:32
Task 4: pendência: variável de ambiente de Codex/Antigravity não documentada; agenteDetectado devolve null — conferir no plano 04
Task 4: complete (commits cf61fb2..9a07522, review clean)
Task 5: BASE 6269ba5, implementador sonnet
Ruling: teste do aviso usa `layouts` em vez de `ambiente` — ambiente sai 2 sem dependências e erro não avisa (por desenho) — se errado, falta só cobertura de ambiente
Task 5: minor (deferred): exitCode 2 sem process.exit não aguarda aviso; fetch pendente segura até 2 s — lina-design-system.mjs:236
Task 5: minor (deferred): LINA_SEM_AVISO por convenção em 5 arquivos de teste (sem helper comum)
Task 5: complete (commits 6269ba5..9404d85, review clean)

## Revisão final (opus) — c0c2e08..23996dc
Importantes: (1) spawnSync bloqueia o laço, timeout da consulta vence, aviso some e consultadoEm gravado — deck/conferir nunca avisam; (2) conferir com arquivo corrompido sai 1 com pilha.
Menores a corrigir: (3) --saida mistura p-*.png velhas; (4) wordcraft-cli info/render sem status; (5) roteiro da ajuda sem conferir; (8) teste sem render: pasta vazia como PATH em vez de symlink.
Ruling: aviso consulta depois do subcomando (não junto) — spec pede aviso quando há versão nova, e spawnSync bloqueia o laço de eventos; plano dizia "começa junto" — custo: até 2 s no fim, uma vez por dia, com rede lenta
Plano 04: detecção Codex/Antigravity (e CLAUDECODE), id winget do poppler e PATH, rodar com shell:true sem aspas em .cmd, teste do caminho wordcraft-cli.
Final fix wave: BASE 23996dc
Final fix wave: 23996dc..315b85b, re-revisão: 6/6 addressed, sem quebra nova.
Verificação do controlador: suíte 197/197; make.sh distorcidas: 0, validate PASSED; conferir no exemplo .pptx gerou PNG, p-02 olhada; arquivo de controle real ausente em $TMPDIR depois da suíte.
