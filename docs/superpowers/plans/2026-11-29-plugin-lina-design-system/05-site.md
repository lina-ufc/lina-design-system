# Plano 05 — Site

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Os títulos das tarefas usam a palavra inglesa `Task` porque os scripts da skill (`task-brief`) só acham esse formato.

**Goal:** a seção 12.2 "Para agentes" vira o único lugar das instruções do plugin (instalar, usar, atualizar); a 12.3 "Ferramentas" ganha a referência do comando `lina-design-system`; `README.md`, `llms.txt`, skill e `AGENTS.md` apontam para a página; `deck` para de gravar dentro do plugin; instalação a partir do GitHub conferida nos três agentes.

**Architecture:** as seções são fragmentos HTML em `capitulos/recursos/` que `sistema.py` monta em `recursos.html` e resume em `llms.txt`. Os comandos que aparecem na página (instalação de programas, atualização) já existem em código (`instalacao()` em `ferramentas/_ambiente.mjs`, `ATUALIZAR` em `ferramentas/_versao.mjs`; subcomandos em `SUBCOMANDOS` de `ferramentas/lina-design-system.mjs`). A página os escreve à mão e um teste de Node falha se divergirem (sem gerar HTML a partir de Node: o `site.yml` só tem Python). O `gen/` do gerador de slides passa a vir de variável de ambiente; o comando aponta para uma pasta temporária.

**Tech Stack:** HTML dos fragmentos (classes de `site.css`: `lead`, `spec`, `mono`, `cap`, `regras`), Python 3 (`sistema.py`), Node (`node:test`), navegador do app para conferir a página.

**Spec:** [`../../specs/2026-11-29-plugin-lina-design-system.md`](../../specs/2026-11-29-plugin-lina-design-system.md), seções "Página do site", "Pré-requisitos do aluno", "Atualizações", "Verificação". Fatos dos agentes: tabela "Fatos apurados" de [`04-plugin.md`](04-plugin.md).

## Global Constraints

- Regra de organização (spec): **todas as instruções ficam na página do site**. Quem chega à 12.2 encontra ali, sem abrir outro arquivo, como instalar, usar e atualizar. `README.md`, `AGENTS.md`, skill e `llms.txt` apontam para a página em vez de repetir instalação.
- Ordem da 12.2 (spec): 1 O que é; 2 Antes de instalar (Windows primeiro); 3 Instalar (Claude Code, Codex, Antigravity CLI, outros); 4 Usar (três exemplos de pedido: apresentação, relatório, POP; o que sai e onde); 5 Atualizar (aviso do comando, comando de cada agente, auto-update do Claude Code); 6 Para o agente (arquivos de referência).
- Linha de pré-requisitos do Windows (spec, literal): `winget install OpenJS.NodeJS.LTS Python.Python.3.13 TheDocumentFoundation.LibreOffice Git.Git`.
- Instalação por agente (comandos de sessão onde o agente tem barra, como o aluno digita):
  - Claude Code: `/plugin marketplace add lina-ufc/lina-design-system` e `/plugin install lina-design-system@lina-design-system`.
  - Codex: `codex plugin marketplace add lina-ufc/lina-design-system` e `codex plugin add lina-design-system@lina-design-system`.
  - Antigravity CLI: `agy plugin install https://github.com/lina-ufc/lina-design-system`.
  - Outros: `git clone https://github.com/lina-ufc/lina-design-system` e abrir o agente na pasta.
- Atualizar: os comandos de `ATUALIZAR` (`_versao.mjs`), um por linha, na ordem; Claude Code: auto-update em `/plugin`, Marketplaces, lina-design-system.
- Nome `lina-design-system` em tudo; grafia "LInA"; textos em português do Brasil; sem emoji; ícones só Phosphor (se houver).
- Nenhuma lista escrita à mão sem teste que a confira com a fonte em código.
- `make.sh` dos templates gera os mesmos arquivos de antes (comparador `ferramentas/_ooxml.mjs` contra a base; `distorcidas: 0`).
- Testes: `node --test 'ferramentas/test/*.test.mjs'` (glob). `progress.md` atualizado a cada tarefa.
- Revisar páginas com `design:ux-copy` (textos de instrução), `humanizer` (prosa), `design:design-critique` e `design:accessibility-review` antes de dar por pronto (CLAUDE.md §7).
- Push fica com o dono; a Task 5 só roda depois dele.

## Review Focus

- **Aluno no Windows lendo só a página**: copia a linha do winget, o comando do agente e um pedido, e chega às saídas sem abrir README nem GitHub. Conferido na Task 1 (leitura de ponta a ponta) e na Task 5 (instalação do GitHub).
- **Comandos da página divergindo do código** (alguém muda `ATUALIZAR` ou um id do winget): teste da Task 1 falha.
- **Subcomando novo sem entrada na 12.3** (ou entrada de subcomando que sumiu): teste da Task 2 falha.
- **Página no celular** (blocos de comando longos): sem rolagem horizontal da página; o bloco rola por dentro. Conferido nas Tasks 1 e 2 a 375 px.
- **Plugin instalado em pasta só de leitura ou sandbox**: `deck` não escreve em `templates/apresentacao/potx/gen/` nem em outra pasta versionada do plugin (só `node_modules/`). Teste da Task 4.

---

### Task 1: Seção 12.2 "Para agentes"

**Files:**
- Modify: `capitulos/recursos/2-para-agentes.html` (reescrita)
- Modify: `sistema.json` (`sub` da entrada "Para agentes")
- Test: `ferramentas/test/pagina-agentes.test.mjs`

**Interfaces:**
- Produces: âncoras estáveis dentro da seção, `id` nos `h3`: `instalar`, `usar`, `atualizar`, `para-o-agente` (a Task 3 aponta para `recursos.html#s-para-agentes`).
- Produces: comandos em `<pre class="mono"><code>…</code></pre>` (um comando por linha, copiável); se `site.css` não tiver estilo para `pre`, acrescentar o mínimo (fundo de superfície, `overflow-x: auto`, sem rolagem da página) usando tokens existentes.
- Conteúdo (ordem e comandos da seção Global Constraints): pré-requisitos com a linha do Windows primeiro e as de macOS (`brew install node python git` e `brew install --cask libreoffice`) e Linux (`sudo apt install nodejs npm python3 libreoffice git`); conferir com `lina-design-system ambiente`. "Usar": abrir o agente na pasta do trabalho; três pedidos de exemplo (apresentação de 8 slides, relatório, POP); saídas: `.pptx`, pasta `-html/` que abre offline e `.pdf`; `.docx` e `.pdf`; na pasta onde o agente foi aberto. Uma frase: em sandbox (Codex), o agente pede para rodar fora dela na geração. "Para o agente": a lista de arquivos de hoje, com `AGENTS.md` e a skill no caminho novo, mais os comandos de `tokens`.
- Os comandos de `textura`/`imagem`/`tokens`/`make.sh` que a 12.2 lista hoje saem dela (vão para a 12.3 na Task 2, os da equipe ficam no `README.md`).

- [ ] **Step 1: Testes que falham** (`pagina-agentes.test.mjs`, lendo o fragmento como texto, entidades HTML decodificadas para `&` `<` `>`):
  - contém a linha do winget literal da spec;
  - para cada `p` em `['node','python','libreoffice','git']` e plataforma em `['darwin','linux']`, o pacote de `instalacao(p, plataforma)` (último item do comando: `brew install --cask libreoffice` dá `libreoffice`) aparece no fragmento;
  - cada comando de cada agente em `ATUALIZAR` aparece literal;
  - os cinco comandos de instalação da seção Global Constraints aparecem literais;
  - `h3` com `id` `instalar`, `usar`, `atualizar`, `para-o-agente`, nessa ordem;
  - não contém `make.sh` nem `ferramentas/textura.mjs`.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** reescrever o fragmento (passar os textos por `design:ux-copy` e `humanizer`); ajustar `sistema.json`.
- [ ] **Step 4:** PASS; suíte inteira PASS; `python3 sistema.py` sem link quebrado; abrir `recursos.html#s-para-agentes` no navegador do app a 1280 px e a 375 px (sem rolagem horizontal da página; screenshot); `design:design-critique` e `design:accessibility-review` na seção, achados resolvidos ou anotados no relatório.
- [ ] **Step 5: Commit** — `feat(site): seção Para agentes com instalar, usar e atualizar`.

### Task 2: Seção 12.3 "Ferramentas" com a referência do comando

**Files:**
- Modify: `capitulos/recursos/3-ferramentas.html`
- Modify: `sistema.json` (`sub` da entrada "Ferramentas")
- Test: `ferramentas/test/pagina-agentes.test.mjs`

**Interfaces:**
- Consumes: Task 1 (arquivo de teste).
- Produces: a 12.3 mantém as três ferramentas do navegador (decisão do controlador: a spec diz que a 12.3 "passa a ser a referência do comando"; as ferramentas do navegador continuam no menu "Ferramentas" e não podem perder a entrada) e ganha `h3 id="comando"` "Comando lina-design-system": uma frase (o agente roda; o aluno raramente digita; detalhe em `--help`), forma de rodar (`node <plugin>/ferramentas/lina-design-system.mjs <subcomando>`), e um `dl.spec` com um `dt` por subcomando (nome em `code`) e uma linha de resumo cada. Exemplos de `textura` e `imagem` com o comando novo (os de hoje da 12.2, com `foto.jpg` no lugar do caminho interno).
- Lista dos subcomandos: os nomes impressos por `node ferramentas/lina-design-system.mjs --help` (bloco indentado de nomes; `SUBCOMANDOS` não é exportado e o módulo despacha ao ser importado).

- [ ] **Step 1: Teste que falha:** rodar `--help` (com `LINA_SEM_AVISO=1`), extrair os nomes; os `dt` da seção `#comando` do fragmento são exatamente esse conjunto; o fragmento contém `gerador-de-padroes.html`, `filtro-de-pontilhado.html`, `editor-de-celulas.html`.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** escrever (`design:ux-copy` nos resumos).
- [ ] **Step 4:** PASS; suíte PASS; `python3 sistema.py` sem link quebrado; navegador a 1280 e 375 px; `design:accessibility-review`.
- [ ] **Step 5: Commit** — `feat(site): referência do comando lina-design-system em Ferramentas`.

### Task 3: README, `llms.txt`, skill e `AGENTS.md` apontam para a página

**Files:**
- Modify: `README.md` (topo: linha "Para agentes de IA")
- Modify: `sistema.py` (`llms.txt`: linha no topo da seção "Para agentes")
- Modify: `skills/lina-design-system/SKILL.md:17`, `AGENTS.md:32`
- Test: `ferramentas/test/plugin.test.mjs`

**Interfaces:**
- Produces: URL única `https://lina-ufc.github.io/lina-design-system/recursos.html#s-para-agentes` nos quatro arquivos. `README.md`: no bloco de links do topo, `- **Para agentes de IA** (instalar o plugin lina-design-system): <URL>`; nenhuma linha de instalação de plugin no README (aviso do `claude plugin validate` aceito). `llms.txt`: primeira linha da seção "## Para agentes" = `- [Instalar e usar o plugin lina-design-system](<URL>): instruções para o aluno e para o agente.`
- O aviso do `agy plugin validate` sobre `AGENTS.md` fica (o arquivo é para agentes sem plugin); uma linha no topo do `AGENTS.md` dizendo isso.

- [ ] **Step 1: Teste que falha** (`plugin.test.mjs`): a URL aparece em `README.md`, `AGENTS.md` e no `SKILL.md`; nenhum dos três contém `/plugin install` nem `agy plugin install`.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** editar.
- [ ] **Step 4:** PASS; `python3 sistema.py` e `llms.txt` com a linha nova no topo da seção; `claude plugin validate .` e `agy plugin validate .` passam.
- [ ] **Step 5: Commit** — `docs(plugin): README, llms.txt, skill e AGENTS.md apontam para a página`.

### Task 4: `deck` sem escrita no plugin

**Files:**
- Modify: `templates/apresentacao/potx/build.js` (`gen/`)
- Modify: `ferramentas/_deck.mjs` (variável para `gen/`)
- Modify: `skills/lina-design-system/SKILL.md:14` (frase sobre escrita no plugin)
- Test: `ferramentas/test/deck.test.mjs`

**Interfaces:**
- Produces: `build.js` lê a pasta de gerados de `process.env.GEN`, padrão `A('gen')` (o `make.sh` não muda). Todos os usos de `A('gen…')`/`` A(`gen/…`) `` passam por essa pasta.
- Produces: `gerarDeck` define `GEN` numa pasta temporária própria do build (a mesma área de `OUT`) e a apaga no fim, como `OUT`. Conferir se `documento` (gerador Word) escreve algo fora de `OUT`; se escrever, mesmo tratamento.
- Skill: a frase passa a dizer que só a primeira execução escreve no plugin (`node_modules/`, precisa de rede) e que o PDF usa o LibreOffice; em sandbox, pedir para rodar fora dela.

- [ ] **Step 1: Teste que falha** (`deck.test.mjs`): `git status --porcelain --ignored -- templates/apresentacao/potx templates/documento-a4/word` antes e depois de `iniciar deck` + `deck` e de `iniciar documento` + `documento` numa pasta temporária: mesma saída, ignorando linhas de `node_modules/`.
- [ ] **Step 2:** FAIL (o `gen/` aparece ou muda; se `gen/` já existir na árvore por causa do `make.sh`, comparar mtime do diretório e listar arquivos novos).
- [ ] **Step 3:** implementar.
- [ ] **Step 4:** PASS; suíte PASS; `sh templates/apresentacao/potx/make.sh` com `distorcidas: 0` e validate PASSED; `node ferramentas/_ooxml.mjs` contra a base: 0 diferenças em `.pptx` e `.potx`; fumaça num clone limpo `fumaça ok`.
- [ ] **Step 5: Commit** — `fix(ferramentas): deck grava gerados fora do plugin`.

### Task 5: Instalação a partir do GitHub e página publicada

Depois do push do dono. Sem código novo, salvo correção do que aparecer (com teste e commit próprio). Registro em `records/05-site-instalacao.md`.

- [ ] **Step 1:** página publicada (`https://lina-ufc.github.io/lina-design-system/recursos.html#s-para-agentes`) aberta no navegador do app a 1280 e 375 px; links e âncoras funcionam.
- [ ] **Step 2:** seguindo só a página, instalar a partir do GitHub nos três agentes, com isolamento quando autenticar e configuração real com remoção no fim quando não (como no plano 04; nunca copiar credencial). `claude plugin list`, `codex plugin list`, `agy plugin list` mostram `lina-design-system` na versão de `plugin.json`.
- [ ] **Step 3:** em um agente (Claude Code com `--plugin-dir` na cópia instalada, ou o que instalou do GitHub), numa pasta vazia: "faça um relatório de duas páginas sobre o ciclo da água com a marca do LInA". Saem `.docx` e `.pdf`; nada escrito no plugin além de `node_modules/`. Olhar duas páginas do PDF.
- [ ] **Step 4:** remover instalações da configuração real; registro; **Commit** — `docs(plano): plano 05 instalação do GitHub`.

## Fim do plano

Atualizar `progress.md` a cada tarefa, escrever `records/05-site-ledger.md`. Pendências do dono: push antes da Task 5; versão do primeiro release e tag `plugin-vX.Y.Z` (fecha o conjunto).
