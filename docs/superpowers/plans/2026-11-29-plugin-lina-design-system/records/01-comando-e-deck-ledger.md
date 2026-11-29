# Plano 01 — ledger de execução

Execução por subagentes (implementador + revisor por tarefa, revisão final do conjunto em opus). Commits 655150d..cb04e86 em `main`, sem push. Cópia do ledger local (`.superpowers/sdd/`, ignorado pelo git).


Spec: docs/superpowers/specs/2026-11-29-plugin-lina-design-system.md (lida).
Base: 655150d (main).

Ruling: trabalhar direto em `main`, commits locais, sem push — progress.md do plano diz "Branch main" e o histórico do repo commita em main — se errado, `git branch` + `git reset` move os commits.

## Pre-flight

| Par / tarefa | Produz vs consome | Achado |
|---|---|---|
| T1→T2,T5,T7 | `diferencas`/modo script + base em $TMPDIR/lina-base | ok; base precisa sair antes de T2 (ordem garante) |
| T2→T6,T7 | `OUT`, `opcoes.rodape`, `FOOT`, post.py lê da pasta do pptx | ok |
| T2↔T5 | ambos mexem no bloco final de build.js | sequencial, ok |
| T3→T7 | `distorcidas()` | ok; T3 roda aspect.py antes de apagar |
| T4→T5,T6,T7 | lina-design-system.mjs, `_ambiente.mjs` | sequencial, ok |
| T5↔T7 | T5 `catalogoLayouts` pede `npm ci` via `garantirDependencias` que só T7 define | Ruling: T5 cria `garantirDependencias` mínima em `_deck.mjs`; T7 reusa — evita duplicar — custo: nenhum |
| T1 | testes vs código | coerente |
| T2 | coerente | |
| T3 | coerente | |
| T4 | coerente | |
| T5 | coerente | |
| T6 | coerente | |
| T7 | coerente; teste "sem pdftoppm" pula no Windows | |

## Tarefas
Base T1: 655150d
Task 1: implementer DONE_WITH_CONCERNS (6bb5f26). Base em /var/folders/fw/jfjydjls12g9g16k09gvszhm0000gn/T/lina-base/. `diferencas` abre zips embutidos (xlsx) por causa de datas internas.
Ruling: HTML `Apresentacao.dc.html` não é determinístico (hash do nome `img/cover-<hash>.png`); comparações de HTML nas tarefas 2/5/7 ignoram esse hash — custo se errado: diferença real no nome da capa passa despercebida.
Task 1: minor (deferred): `_ooxml.mjs:43` filtro redundante; sem teste de zip embutido; mkdtemp do teste não removido; regex de extensão sensível a maiúsculas.
Task 1: complete (commits 655150d..6bb5f26, review clean)
Base T2: 6bb5f26
Task 2: implementer DONE (91fecc3). HTML varia também em img/fit-<hash> (mtimeMs); normalizar (cover|fit)-<hash>.
Task 2: minor (deferred): README.md:28 redação ambígua sobre FOOT vs opcoes.rodape; estilo PASTA+'/x' em post.py.
Ruling: `open()` sem encoding em post.py quebra acentos no Windows (cp1252) — Tarefa 7 roda todo Python com `PYTHONUTF8=1` no env, cobre post.py e embed-deck-stage.py sem mexer neles — custo se errado: make.sh no Windows da equipe segue sem UTF-8 (fora do escopo do aluno).
Task 2: complete (commits 6bb5f26..91fecc3, review clean)
Base T3: 91fecc3
Task 3: implementer DONE (cff5a5c). Citações velhas de aspect.py fora do brief: memoria/README.md:5,10; memoria/python-313-checagens.md:3,6; templates/documento-a4/check_word.py:19; LICENSE:8.
Task 3: fix round 1/5 (4 addressed, 1 open — LICENSE caminho dentro do parêntese de potx/; commits cff5a5c..a8e4d7d)
Task 3: fix round 2/5 (1 addressed, 0 open; commits a8e4d7d..f1f0593). Re-review: diff de 2 linhas no LICENSE conferido pelo controlador — Ruling: subagente para 2 linhas de texto custa mais que o risco.
Task 3: minor (deferred): make.sh:5 cabeçalho ainda pede pillow (render.sh usa); mkdtemp não removido em aspecto.test.mjs.
Task 3: complete (commits 91fecc3..f1f0593, review clean)
Base T4: f1f0593
Task 4: implementer DONE_WITH_CONCERNS (fcf4eee). Só `ambiente` registrado; demais subcomandos dão "não existe" até T5-T7.
Ruling: `node --test ferramentas/test/` (diretório) falha no Node 26; tarefas seguintes usam `node --test 'ferramentas/test/*.test.mjs'` — custo: nenhum.
Task 4: minor (deferred): versao() reexecuta python --version; teste de ambiente sem caso 'falta'; -h só na raiz.
Task 4: fix round 1/5 (3 addressed, 0 open; commits fcf4eee..76853c8)
Task 4: minor (deferred): `rodar` com shell:true não cita args com espaço (hoje args fixos).
Task 4: complete (commits f1f0593..76853c8, review clean)
Base T5: 76853c8
Task 5: implementer DONE (76b3e76). README abrevia 3.1/3.2/3.3 (nomes reais '3.x Ícones · …'); README não editado — vai para o plano 05 (site/README).
Task 5: minor (deferred): helper `espacos` no catálogo repete regra de defLayout; padEnd deixa espaço à direita; readFileSync cru se build sair 0 sem arquivo; sem teste do npm ci; env CATALOGO genérico.
Task 5: complete (commits 76853c8..76b3e76, review clean)
Base T6: 76b3e76
Task 6: implementer DONE (ed5705c). Layouts: 1.2, 1.4, 1.5, 4.1, 5.5 (comp.tabela), 6.1.
Task 6: minor (deferred): existsSync+copyFileSync (TOCTOU; COPYFILE_EXCL); nome com .deck.js duplica sufixo; teste não confere arquivo intacto após recusa.
Task 6: complete (commits 76b3e76..ed5705c, review clean)
Base T7: ed5705c
Task 7: implementer DONE (c4eb88a). soffice com -env:UserInstallation próprio (paralelo). gen/ compartilhada entre builds paralelos.
Controlador: HTML servido local (6 slides, Outfit+JetBrains Mono carregadas, console sem erro); PDF 6 páginas com rodapé e fontes ok.
Task 7: review Needs fixes — rodapé do HTML ignora --rodape/opcoes.rodape (html.js:121). Fix round 1 enviado (+ erros Error: sem pilha, regex /at /).
Task 7: minor (deferred): potx/gen/ compartilhada entre builds paralelos (escrita não atômica, existsSync+write); npm ci simultâneo; OUT fica em tmpdir em exceção inesperada; pdftoppm falho aborta deck.
Task 7: fix round 1/5 (3 addressed, 0 open; commits c4eb88a..1c41788)
Task 7: complete (commits ed5705c..1c41788, review clean)
Revisão final: opus — revisão do conjunto inteiro (7 tarefas integradas), raciocínio alto pedido pela skill.
Revisão final: Pronto com correções — 1 Critical (npm sem extensão no Windows), 4 Important (r.error engolido; EBUSY na cópia; node_modules parcial; regex img com espaço), minors promovidos. Onda única: final-fix-findings.md.
Ruling: minors restantes do ledger ficam (triagem da revisão final: cosméticos ou caso impossível) — custo: retrabalho pequeno se algum aparecer no plano 04 (job windows-latest).
Correção de premissa: assets() regrava gen/provisoria.png etc. em TODO build, não só no primeiro; corrida paralela vale sempre (janela de ms) — fica, plano 04 testa paralelo no Windows.
Base onda final: 1c41788
Onda final: implementer DONE (cb04e86), 129/129, make.sh + comparador 0.
Onda final: re-review 11/11 ADDRESSED, nenhuma quebra nova (1c41788..cb04e86).
