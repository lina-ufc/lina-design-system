# Plano 02 — ledger de execução

Execução por subagentes (implementador + revisor por tarefa, revisão final do conjunto em opus). Commits b4472ca..910974d em `main`, sem push. Cópia do ledger local (`.superpowers/sdd/`, ignorado pelo git).


Spec: docs/superpowers/specs/2026-11-29-plugin-lina-design-system.md (seções Documento, Comando, Windows, Verificação).
Base: b4472ca (main).

Ruling: trabalhar direto em `main`, commits locais, sem push — mesmo ruling do plano 01, usuário pediu execução — se errado, `git branch` + `git reset` move os commits.

## Pre-flight

| Par / tarefa | Produz vs consome | Achado |
|---|---|---|
| T1→T2..T5 | `OUT` no Word build.js; base em $TMPDIR/lina-base-doc | ok; base sai antes de T2 |
| T2→T3 | `pecas`, gancho DOC, `capaRelatorio`; mesmo build.js e mesmo arquivo de teste | sequencial, ok |
| T2,T3→T4 | `meta`/peças usados pelos exemplos | ok |
| T4→T5 | `iniciar documento` usado nos testes de T5 | ok |
| T5↔T6 | ambos mexem `_deck.mjs` e `lina-design-system.mjs` | sequencial, ok |
| T6 | catálogo do potx muda formato; `layouts` contrato igual | ok; regressão deck via comparador |
| T1 | coerente | |
| T2 | coerente; jszip vem de potx/node_modules | |
| T3 | coerente | |
| T4 | coerente; wordcraft-cli, soffice, pdftoppm presentes | |
| T5 | coerente; testes pulam sem conversor | |
| T6 | coerente; nove fragmentos em capitulos/componentes | |

Ambiente: wordcraft-cli, soffice, python3.13, pdftoppm presentes; word/node_modules presente.

## Tarefas
Base T1: b4472ca
Task 1: implementer dispatched (sonnet, a591abb02c6b7b87f)
Task 1: implementer DONE_WITH_CONCERNS (6d4ed32). Base em /var/folders/fw/jfjydjls12g9g16k09gvszhm0000gn/T/lina-base-doc/. _ooxml.mjs normaliza fontes ofuscadas (fontKey aleatório). Concerns = observações.
Task 1: reviewer dispatched (sonnet, ab2b749b734dc18a3)
Task 1: minor (deferred): normalização de fontes sem teste; _ooxml.mjs:38-41 TypeError se r:id não casar.
Task 1: complete (commits b4472ca..6d4ed32, review clean)
Base T2: 6d4ed32
Ruling: T2 aceita só relatorio; artigo/pop na T3 — brief da T2 cobre só Relatório — custo: nenhum.
Task 2: implementer dispatched (sonnet, ae8015a2a0f47fe0e)
Task 2: implementer DONE_WITH_CONCERNS (143a341). meta ganhou lema, universidade. Corpo do aluno em 1 coluna; Figura/Tabela N. automáticas. Concerns: figura alta sem limite de altura; erro não-Error do código do aluno (TypeError) sai sem 'Error:'.
Ruling: TypeError etc. do código do aluno — Task 5 extrai 1ª linha /^(\w*Error): (.*)$/m, não só Error — custo: nenhum (carregar na dispatch T5).
Task 2: controlador verificou regressão: make.sh 0, comparador 0 nos seis.
Task 2: minor (deferred): teste não afirma ação/aspas; tabela linha curta; description do .dotx vai pro docx do aluno; EXIF ignorado; meta.codigo sem teste.
Ruling: T3 acrescenta afirmação de 'ação' e aspas no teste do Relatório e limita altura da figura à altura útil (reduz largura na proporção) — Review Focus pede 'sai igual' e figura alta estoura página — custo: diff pequeno na T3.
Task 2: complete (commits 6d4ed32..143a341, review clean)
Base T3: 143a341
Task 3: implementer dispatched (sonnet, a1eeab08f9dfc169a)
Task 3: implementer DONE (5462564). Peças passos, atencao, fimPop; capaArtigo/capaPop; rotulo nas duas; versao POP no rodapé. Concern: atencao 1 pt abaixo, lista encosta.
Task 3: review Approved. Ruling: corrigir 3 minors agora (passos/atencao em largo(), espaço após atencao, >9 afiliações lança erro) — defeitos visíveis ao aluno, mesmo arquivo — custo: uma rodada curta.
Task 3: minor (deferred): Artigo sem revista mostra cabeçalho corrente na capa; espaço solto em relacionados; TypeError p/ tipos errados (T5 limpa).
Task 3: fix round (resume a1eeab08f9dfc169a)
Task 3: fix round 1 (6eeb3ac) — re-review controlador: 3 ajustes corretos, teste novo afirma mensagem.
Task 3: complete (commits 143a341..6eeb3ac, review clean)
Base T4: 6eeb3ac
Ruling: imagem do exemplo após cópia — iniciar substitui marcador __PLUGIN__ por caminho absoluto do repo (ou alternativa mais simples do implementador) — caminho relativo do plugin não existe na pasta do aluno — custo: arquivo do aluno com caminho absoluto da máquina.
Task 4: implementer dispatched (sonnet, a274ca1b7ac6ea4ac)
Task 4: implementer DONE (869964c). Marcador __PLUGIN__ trocado pelo iniciar; imagem trama-capa.png. Render 3/2/2 págs.
Task 4: controlador olhou render (render-t4/montagem.png): capas ok, figura ok, tabelas cabem; marcadores de lista saem como caixa no LibreOffice (igual ao exemplo do template, não regressão).
Task 4: review Approved. Ruling: 3 minors (teste existsSync da IMAGEM copiada; raiz com ' no caminho — escapar; comentário POP numero/versao) vão na dispatch da T5 — T5 já mexe nesses arquivos — custo: commit da T5 um pouco maior.
Task 4: complete (commits 6eeb3ac..869964c, review clean)
Base T5: 869964c
Task 5: implementer dispatched (sonnet, a9a643dfc81d74518), com rulings T2 (erro não-Error) e T4 (3 minors)
Task 5: implementer DONE (869964c..HEAD). Concerns: npm ci do Word sem node_modules não exercitado; escape ' sem teste; throw string cai em fallback; EBUSY real não reproduzido.
Task 5: review Approved. minor (deferred p/ onda final): mkdirSync(dest) fora do try em _documento e _deck (pilha + tmp vaza com --saida arquivo); cópia 'feche-o' duplicada ~6 linhas; teste figura acento não confere media no zip; teste sem-wordcraft frágil se wordcraft ao lado do node.
Task 5: complete (commits 869964c..7534adc, review clean)
Base T6: 7534adc
Task 6: implementer dispatched (sonnet, a2c430b22f139b73e)
Task 6: implementer DONE (743d21e). Passos→tileNumero decisão do implementador; marcador em semPagina; Nota/Cabeçalho sem data-comp.
Task 6: review Approved. minor (deferred): _componentes.mjs:173 h2 nulo TypeError; :174 só primeiro faca/nao; regex do teste frágil a '>'; mapa slide/word/latex verboso.
Task 6: complete (commits 7534adc..743d21e, review clean)
Final review: base b4472ca
Controlador: garantirDependencias(<cópia de word sem node_modules>) instala e sai ok (concern T5 #1 resolvido).
Final review: dispatched (opus, af9b88701c1aa462e)
Final review (opus): Com correções. 5 Important (Relatório 1 coluna vs modelo 2; capa estoura com título longo; EXIF; erro sem linha; tabela sem validação) + minors.
Ruling: onda de correção única (ae7e299d658723e57) para tudo menos colunas do Relatório — layout é decisão do usuário (CLAUDE.md §2) — custo: nenhum.
Pendente usuário: Relatório do aluno em 1 ou 2 colunas.
Fix wave: f152daa (10 itens), suíte 168/168, regressões 0.
Re-review fix wave: Approved. minor (parked): webp/tiff com EXIF rotacionado declarado png (build.js:652); teste capa conta /Type /Page.
Relatório 2 colunas (decisão do usuário): 910974d, diff revisado pelo controlador, render ok (render-2col/montagem.png).
Verificação final controlador: suíte 169/169; make.sh Word + comparador 0 nos seis.
