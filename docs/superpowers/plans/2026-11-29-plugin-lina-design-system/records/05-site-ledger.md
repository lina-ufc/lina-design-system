# Plano 05 — ledger de execução

Execução por subagentes (implementador sonnet + revisor sonnet por tarefa, revisão final em opus). Commits c7ed569..42a5dc5 em `main`, sem push. Cópia do ledger local (`.superpowers/sdd/`, ignorado pelo git).


Spec: docs/superpowers/specs/2026-11-29-plugin-lina-design-system.md (Página do site, Pré-requisitos, Atualizações, Verificação).
Base: c7ed569 (main).

Ruling: trabalhar direto em `main`, commits locais, sem push — mesmo ruling dos planos 01-04 — se errado, `git branch` + `git reset` move os commits.
Ruling: Task 5 não roda nesta sessão — depende do push do dono (plano diz) — custo: plano fica 4/5 até o push.

## Pre-flight

| Par / tarefa | Produz vs consome | Achado |
|---|---|---|
| T1↔T2 | `pagina-agentes.test.mjs` criado T1, estendido T2; ambos mexem `sistema.json` (entradas diferentes) | sequencial, ok |
| T1↔T2 | comandos textura/imagem saem da 12.2 (T1) e entram na 12.3 (T2) | entre T1 e T2 ficam só no README/nenhum lugar; aceitável, commits seguidos |
| T1↔T3 | T3 usa âncora `#s-para-agentes`; `sistema.py:55` gera `s-` + stem sem prefixo = `s-para-agentes` | ok |
| T3↔T4 | ambos editam `SKILL.md` (linhas 17 e 14) | sequencial, ok |
| T1 | `instalacao(p, plataforma)` e `ATUALIZAR` exportados (`_ambiente.mjs:56`, `_versao.mjs:9`); `site.css` sem regra `pre` (acrescentar mínimo, previsto) | ok |
| T2 | `--help` lista subcomandos; teste roda processo | ok |
| T3 | validate pede CLIs locais | ok |
| T4 | teste com git status ignorados; gen/ pode já existir | previsto no plano |
| T5 | depende de push | fora desta sessão |

## Tarefas
Task 1: BASE c7ed569, implementador sonnet
Task 1: implementador DONE b835cae. Ruling: "Antes de instalar" como h4 dentro de Instalar (brief fixa 4 h3 com id) — ordem da spec mantida — se errado, novo h3 e teste de ids.
Task 1: review Approved, 0 Critical/Important. Minores parcados para a onda final: teste de pacotes com `includes` fraco (pagina-agentes.test.mjs:117-123, plan-mandated); winget escrito à mão no teste (usar instalacaoJunta); "Todos estão na raiz" ambíguo (2-para-agentes.html:72); falta "reabrir o terminal depois do winget"; pre sem aria-label; h4 mais forte que h3 (padrão existente). Skills de design não rodaram no subagente — controlador roda na verificação final.
Task 1: complete (commits c7ed569..b835cae, review clean)
Task 2: BASE 6e7603b, implementador sonnet
Task 2: implementador DONE_WITH_CONCERNS 6c84454 (skills à mão; resumos de textura/imagem vêm das ferramentas do navegador) — concerns menores, seguir para review.
Task 2: review Approved, 0 Critical/Important. Minores parcados para a onda final: resumo de `cores` (3-ferramentas.html:38; combinações, não lista); "faz o mesmo e mais" exagero (:3); exemplos usam `lina-design-system` sem `node …mjs` (:44,46); CRLF no parser do --help (pagina-agentes.test.mjs:85-86).
Task 2: complete (commits 6e7603b..6c84454, review clean)
Task 3: BASE cf4e341, implementador sonnet
Task 3: implementador DONE 32e12c5.
Task 3: review Approved, 0 Critical/Important. Minores sem ação: teste do llms.txt confere sistema.py (fonte); regex de instalação cobre só `/plugin install` e `agy plugin install` (como no brief).
Task 3: complete (commits cf4e341..32e12c5, review clean)
Task 4: BASE fc193c7, implementador sonnet
Task 4: implementador DONE f033480.
Task 4: review Approved, 0 Critical/Important. Minores parcados: regex `/^gen\//` não cobre `gen` puro nem `gen\` (build.js:557); ~330 PNG regerados por deck (sem cache); `GEN` nome genérico (_deck.mjs:70).
Task 4: complete (commits fc193c7..f033480, review clean)
Task 5: não executada — depende de push do dono.
Final review (opus): 4 Important (texto/teste), 7 minores a corrigir; triagem dos parcados: só os de texto entram. Ruling: tirar `node ferramentas/tokens.mjs` (sem --check) da 12.2 — grava dentro do plugin, contradiz skill — custo se errado: uma linha de volta.
Fix wave: 42a5dc5 (DONE_WITH_CONCERNS: medição 375 por file:// em headless; regeneração de tokens acrescentada ao README).
Re-revisão da onda: limpa (11/11). Verificação do controlador: suíte 218/218; sistema.py ok; recursos.html servido a 375 px scrollWidth 375, nada fora da tela; 14 pre com tabindex; títulos h2>h3>h4 sem salto.
