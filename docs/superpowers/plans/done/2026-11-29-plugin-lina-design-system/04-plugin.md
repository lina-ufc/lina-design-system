# Plano 04 — Plugin

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Os títulos das tarefas usam a palavra inglesa `Task` porque os scripts da skill (`task-brief`) só acham esse formato.

**Goal:** transformar a raiz do repositório no plugin `lina-design-system` para Claude Code, Codex e Antigravity CLI: manifestos com versão única, skill em `skills/lina-design-system/`, `AGENTS.md`, `CHANGELOG.md`, detecção do agente para o aviso de versão, job `windows-latest` e instalação real nos três agentes.

**Architecture:** `plugin.json` na raiz serve Codex e Antigravity (testado: os dois leem a raiz). Claude Code ignora a raiz e lê `.claude-plugin/plugin.json` (mesmo conteúdo) e `.claude-plugin/marketplace.json`; o Codex também aceita esse marketplace (testado), então não há `.agents/plugins/marketplace.json`. A skill é auto-descoberta em `skills/<nome>/SKILL.md` nas três plataformas. Um teste de Node mantém versão e nome iguais em todos os manifestos e no `CHANGELOG.md`. Um script de fumaça em Node (`ferramentas/fumaca.mjs`) roda o roteiro do aluno numa pasta vazia; o job do GitHub Actions o roda no Windows e no Linux.

**Tech Stack:** Node (ESM, `node:test`), GitHub Actions (`windows-latest`, `ubuntu-24.04`), CLIs `claude` 2.1.330, `codex` 0.154.0, `agy` 1.5.13 (instalados na máquina do dono).

**Spec:** [`../../../specs/done/2026-11-29-plugin-lina-design-system.md`](../../../specs/done/2026-11-29-plugin-lina-design-system.md), seções "Distribuição", "Windows", "Atualizações", "Verificação".

## Fatos apurados (2026-11-29, docs + testes em cópia no scratchpad)

| | Claude Code | Codex | Antigravity CLI |
|---|---|---|---|
| Manifesto | `.claude-plugin/plugin.json` (a raiz é ignorada) | `plugin.json` na raiz | `plugin.json` na raiz |
| Marketplace | `.claude-plugin/marketplace.json`, `source: "./"` | aceita o mesmo arquivo | não usa (instala por URL) |
| Instalar | `claude plugin marketplace add lina-ufc/lina-design-system` + `claude plugin install lina-design-system@lina-design-system` | `codex plugin marketplace add lina-ufc/lina-design-system` + `codex plugin add lina-design-system@lina-design-system` | `agy plugin install https://github.com/lina-ufc/lina-design-system` |
| Atualizar | `claude plugin marketplace update lina-design-system` + `claude plugin update lina-design-system@lina-design-system` | `codex plugin marketplace upgrade lina-design-system` + `codex plugin add lina-design-system@lina-design-system` | reinstalar (`agy plugin install …`) |
| Validar | `claude plugin validate <dir>` | não existe | `agy plugin validate <dir>` |
| Variável no shell do agente | `CLAUDECODE` (vaza para `codex`/`agy` lançados de dentro do Claude) | `CODEX_THREAD_ID` | `ANTIGRAVITY_AGENT` |
| Caminho do plugin na skill | `${CLAUDE_PLUGIN_ROOT}` substituído no texto do `SKILL.md` (não existe no Bash do agente) | sem substituição: relativo à pasta da skill | sem substituição: relativo à pasta da skill |

Avisos esperados e aceitos: `claude plugin validate` avisa do `CLAUDE.md` na raiz (não é carregado; é da equipe); `agy plugin validate` anota a falta de `logo`.

## Global Constraints

- Nome `lina-design-system` em tudo: plugin, marketplace, skill, comando, textos (spec, regra de nome). Instalação no Claude Code: `lina-design-system@lina-design-system`.
- Versão: número semântico único; `plugin.json`, `.claude-plugin/plugin.json` e o primeiro `## X.Y.Z` do `CHANGELOG.md` iguais. Tag `plugin-vX.Y.Z`. A versão fica `0.1.0` neste plano; o dono escolhe a do primeiro release.
- Instalação a partir do repositório, sem npm nem diretórios oficiais (spec, não objetivos).
- Windows nativo, sem WSL: nada de `sh` no caminho do comando; job `windows-latest` roda o roteiro do aluno.
- Textos públicos em português do Brasil, sem emoji, grafia "LInA". Erro do usuário: código 2, `Erro: …` via `fail()`.
- Arquivos do repositório (`AGENTS.md`, skill) são para o agente, não para o aluno; instruções de instalação ficam na página do site (plano 05). Aqui `AGENTS.md` e a skill só apontam para `https://lina-ufc.github.io/lina-design-system/recursos.html`.
- Nenhuma lista de layouts, cores ou subcomandos escrita à mão: a skill manda rodar `--help`, `layouts`, `componentes`, `cores`.
- Testes: `node --test 'ferramentas/test/*.test.mjs'` (forma glob), sem rede. `progress.md` atualizado a cada tarefa, quando a checagem dela passa.
- Push, tag e release ficam com o dono. Instalação a partir do GitHub e job verde só depois do push.

## Review Focus

- **Codex ou Antigravity lançado de dentro do Claude Code** (`CLAUDECODE` herdado): aviso mostra o comando do agente de fora, não o do Claude. Teste na Task 3.
- **Pasta do aluno com espaço e acento no Windows** (`.cmd` rodado com `shell: true`): `npm ci`, LibreOffice e `wordcraft-cli` recebem o caminho inteiro. Fumaça da Task 4 usa `pasta ç/aula final`.
- **Plugin recém-instalado sem `node_modules`** (cópia limpa do repositório): primeiro `deck` roda `npm ci` dentro do plugin e funciona. Fumaça da Task 4 e instalação da Task 5 partem de clone limpo.
- **Manifestos com versões diferentes** (alguém sobe uma só): Claude não entrega a atualização ou o aviso mente. Teste na Task 1.
- **Caminhos citados na skill depois da mudança de pasta**: cada caminho que a skill e o `AGENTS.md` citam existe a partir da raiz do plugin. Teste na Task 2.

---

### Task 1: Manifestos, versão única e `CHANGELOG.md`

**Files:**
- Modify: `plugin.json` (acrescentar `author`)
- Create: `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`
- Create: `CHANGELOG.md` (raiz)
- Create: `.github/workflows/release-plugin.yml`
- Test: `ferramentas/test/plugin.test.mjs`

**Interfaces:**
- Produces: `plugin.json` e `.claude-plugin/plugin.json` = `{ "name": "lina-design-system", "version": "0.1.0", "description": <a de hoje>, "author": { "name": "LInA · IAUD/UFC" } }`, idênticos. `.claude-plugin/marketplace.json` = `{ "name": "lina-design-system", "owner": { "name": "LInA · IAUD/UFC" }, "plugins": [{ "name": "lina-design-system", "source": "./", "description": <a mesma> }] }` (sem `version` na entrada: o `plugin.json` vence e o validate avisa).
- Produces: `CHANGELOG.md` no formato de `templates/apresentacao/CHANGELOG.md` (título, parágrafo de como publicar com a tag `plugin-vX.Y.Z`, regra maior/menor/correção para o plugin), primeira entrada `## 0.1.0 · 2026-11-29` resumindo o comando (subcomandos por nome).
- Produces: `release-plugin.yml` no molde de `release-apresentacao.yml`: tag `plugin-v*`; confere tag = CHANGELOG = `plugin.json` = `.claude-plugin/plugin.json`; `gh release create` com as notas da primeira entrada, sem arquivos anexos.

- [ ] **Step 1: Testes que falham** (`plugin.test.mjs`): os dois `plugin.json` são `deepEqual`; `name` = `lina-design-system` nos dois, no marketplace e na entrada dele; `version` casa `^\d+\.\d+\.\d+$` e é igual ao primeiro `## X.Y.Z` do `CHANGELOG.md`; entrada do marketplace tem `source: "./"` e não tem `version`.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** criar os arquivos.
- [ ] **Step 4:** PASS; suíte inteira PASS; `claude plugin validate .` passa (aviso do `CLAUDE.md` aceito); `agy plugin validate .` passa; o YAML do workflow carrega (`node -e` com parser simples ou `python3 -c 'import yaml…'` se houver; senão `actionlint` se instalado; anotar qual).
- [ ] **Step 5: Commit** — `feat(plugin): manifestos, versão única e CHANGELOG`.

### Task 2: Skill `lina-design-system` e `AGENTS.md`

**Files:**
- Move: `SKILL.md` → `skills/lina-design-system/SKILL.md` (`git mv`)
- Create: `AGENTS.md` (raiz)
- Modify: `sistema.py:275` (`AGENTES`), `capitulos/recursos/2-para-agentes.html:5` (link), `CLAUDE.md` §1 item 3 (caminho)
- Test: `ferramentas/test/plugin.test.mjs`

**Interfaces:**
- Produces: frontmatter `name: lina-design-system`, `description` atual acrescida de "e o comando lina-design-system que gera apresentações (.pptx, HTML, PDF) e documentos (.docx, PDF) na pasta do aluno". Corpo: índice de hoje, com uma linha no topo: caminhos são relativos à raiz do plugin. Seção nova no topo, "Comando lina-design-system":
  - Como rodar: `node "${CLAUDE_PLUGIN_ROOT}/ferramentas/lina-design-system.mjs" <subcomando>`. Se `${CLAUDE_PLUGIN_ROOT}` aparecer literal (Codex, Antigravity, clone), a raiz do plugin é a pasta dois níveis acima deste `SKILL.md`.
  - Roteiro: `ambiente`, `iniciar deck|documento`, editar o arquivo do aluno, `deck`/`documento`, `conferir` e olhar as PNG. Saídas na pasta atual do aluno. Nunca editar arquivos do plugin. `--help` de cada subcomando é a referência; `layouts`, `componentes` e `cores` dão as listas.
  - Linha de versão nova (stderr) é para contar ao aluno.
  - Instalação e atualização: link da página `recursos.html`.
  - A seção "Gerar padrões e imagens" passa a usar `lina-design-system textura|imagem|cores` (flags iguais).
- Produces: `AGENTS.md`, curto (≤ 60 linhas): o que é o LInA (uma frase); regras que mais quebram (paleta só de `assets/lina-palette.js`, imagem sem distorção, ícones só Phosphor, grafia "LInA", sem emoji, textos em português do Brasil); o mesmo roteiro do comando (`node ferramentas/lina-design-system.mjs …` a partir da raiz); onde ler mais (`skills/lina-design-system/SKILL.md`, `README.md`, página do site); "`CLAUDE.md` é da equipe que mantém o sistema e não se aplica a quem só usa".
- `sistema.py`: `AGENTES` troca `SKILL.md` por `skills/lina-design-system/SKILL.md` e acrescenta `AGENTS.md` ("Porta de entrada para agentes sem plugin."). Link da 12.2 aponta para o caminho novo; o resto da página fica para o plano 05.

- [ ] **Step 1: Testes que falham** (`plugin.test.mjs`): `SKILL.md` não existe na raiz; `skills/lina-design-system/SKILL.md` tem `name: lina-design-system` no frontmatter; todo trecho entre crases em `SKILL.md` e `AGENTS.md` que pareça caminho de arquivo do repositório (casa `^[\w.-]+(/[\w.@-]+)+$` ou termina em `.md|.js|.mjs|.html|.json|.css|.py`, sem espaço, sem `*`, sem `<`) existe a partir da raiz; `AGENTS.md` contém `lina-design-system.mjs`, `CLAUDE.md` e `recursos.html`.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** mover, escrever, atualizar links.
- [ ] **Step 4:** PASS; suíte inteira PASS; `python3 sistema.py` sem link quebrado e `llms.txt` com `skills/lina-design-system/SKILL.md` e `AGENTS.md`; `claude plugin validate .` lista a skill `lina-design-system`; `agy plugin validate .` com `skills 1`.
- [ ] **Step 5: Commit** — `feat(plugin): skill lina-design-system e AGENTS.md`.

### Task 3: Detecção do agente e comandos de atualização

**Files:**
- Modify: `ferramentas/_versao.mjs` (`ATUALIZAR`, `agenteDetectado`)
- Test: `ferramentas/test/versao.test.mjs`

**Interfaces:**
- Produces: `ATUALIZAR` com os comandos de terminal da tabela "Fatos apurados" (linha Atualizar), dois comandos unidos por ` && `: Claude Code `claude plugin marketplace update lina-design-system && claude plugin update lina-design-system@lina-design-system`; Codex `codex plugin marketplace upgrade lina-design-system && codex plugin add lina-design-system@lina-design-system`; Antigravity CLI `agy plugin install https://github.com/lina-ufc/lina-design-system`.
- Produces: `agenteDetectado(env)`, nesta ordem: `ANTIGRAVITY_AGENT` → `Antigravity CLI`; `CODEX_THREAD_ID` ou `CODEX_CI` → `Codex`; `CLAUDECODE` ou `CLAUDE_PLUGIN_ROOT` → `Claude Code`; senão `null`. Comentário de uma linha: variáveis não documentadas, observadas em 2026-11-29.
- O helper `run` de `versao.test.mjs` e os testes que rodam o comando passam a limpar `CLAUDECODE`, `CODEX_THREAD_ID`, `CODEX_CI` e `ANTIGRAVITY_AGENT` (a suíte roda dentro do Claude Code).

- [ ] **Step 1: Testes que falham:** `agenteDetectado({ CLAUDECODE: '1', CODEX_THREAD_ID: 'x' }) === 'Codex'`; `({ CLAUDECODE: '1', ANTIGRAVITY_AGENT: '1' }) === 'Antigravity CLI'`; `({ CLAUDECODE: '1' }) === 'Claude Code'`; `({}) === null`; `versao` com `CODEX_THREAD_ID=x` e servidor `9.9.9`: só a linha do Codex, com `codex plugin marketplace upgrade`; teste existente do Claude Code passa a esperar `claude plugin marketplace update lina-design-system`.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** implementar.
- [ ] **Step 4:** PASS; suíte inteira PASS (rodada de dentro do Claude Code, onde `CLAUDECODE` existe).
- [ ] **Step 5: Commit** — `feat(ferramentas): detecção de Codex e Antigravity no aviso de versão`.

### Task 4: Fumaça e job `windows-latest`

**Files:**
- Create: `ferramentas/fumaca.mjs`
- Create: `.github/workflows/plugin.yml`
- Modify: `ferramentas/_ambiente.mjs` (`rodar`)
- Test: `ferramentas/test/ambiente.test.mjs`

**Interfaces:**
- Produces: `node ferramentas/fumaca.mjs [pasta]`: cria `pasta` (padrão: nova em `os.tmpdir()`) e dentro dela a subpasta `pasta ç`; lá roda o comando (`process.execPath` + `ferramentas/lina-design-system.mjs`, `LINA_SEM_AVISO=1`) com `iniciar deck "aula final"`, `deck "aula final.deck.js"`, `iniciar documento rel --modelo relatorio`, `documento rel.documento.js`; falha (código 1, a lista do que faltou) se não existir algum de `aula final.pptx`, `aula final.pdf`, `aula final-html/` com um `.html` dentro, `rel.docx`, `rel.pdf`; repassa stdout/stderr de cada passo; imprime `fumaça ok` no fim.
- Produces: `rodar(cmd, args, opts)` com `shell: true` (`.cmd`/`.bat` no Windows) põe aspas em cada argumento que tenha espaço ou caractere especial do `cmd.exe`, além do próprio `cmd`. Função pura exportada `argumentoCmd(a): string` para testar sem Windows.
- Produces: `plugin.yml`: em push para `main`, pull request e `workflow_dispatch`; matriz `windows-latest` e `ubuntu-24.04`; `actions/checkout@v4` (é o "clone simples" da spec: sem `node_modules`), `setup-node@v4` (20), `setup-python@v5` (3.13), LibreOffice (Windows: `choco install libreoffice-fresh -y` e o `soffice.exe` no local padrão que `acharSoffice` já conhece; Linux: `apt-get install -y --no-install-recommends libreoffice-impress libreoffice-writer`), depois `node ferramentas/lina-design-system.mjs ambiente` e `node ferramentas/fumaca.mjs`. Sem `shell: bash` no passo da fumaça (roda no `pwsh` padrão do Windows).

- [ ] **Step 1: Testes que falham** (`ambiente.test.mjs`): `argumentoCmd('a')` = `a`; `argumentoCmd('pasta ç/aula final.pptx')` = `"pasta ç/aula final.pptx"`; `argumentoCmd('a&b')` = `"a&b"`.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** implementar `argumentoCmd` e usar em `rodar`; escrever `fumaca.mjs` e `plugin.yml`.
- [ ] **Step 4:** PASS; suíte inteira PASS; `node ferramentas/fumaca.mjs` num clone limpo (`git clone --depth 1 file://$PWD <tmp>/plugin`, depois `node <tmp>/plugin/ferramentas/fumaca.mjs`) imprime `fumaça ok` e o primeiro `deck` rodou `npm ci`; YAML carrega como na Task 1. Job verde no Windows fica pendente do push (anotar no `progress.md`).
- [ ] **Step 5: Commit** — `ci(plugin): fumaça do roteiro do aluno no Windows e no Linux`.

### Task 5: Instalação real nos três agentes

Sem código novo, salvo correção do que a instalação revelar (cada correção com teste e commit próprio). Registro em `records/04-plugin-instalacao.md`.

**Files:**
- Create: `docs/superpowers/plans/2026-11-29-plugin-lina-design-system/records/04-plugin-instalacao.md`

**Interfaces:**
- Consumes: Tasks 1–4 commitadas. Fonte da instalação: clone limpo `git clone file://<repo> <tmp>/lina-design-system` (só o versionado; a pasta de trabalho tem 2,1 GB de gerados).
- Isolamento: configuração dos agentes em pastas temporárias quando a CLI permitir (`CLAUDE_CONFIG_DIR`, `CODEX_HOME`, `HOME` para o `agy`); se a sessão do agente precisar da conta do dono, instalar na configuração real e remover no fim (`claude plugin uninstall`, `claude plugin marketplace remove`, `codex plugin remove`, `codex plugin marketplace remove` se existir, `agy plugin uninstall`), registrando o que foi feito. Nunca copiar arquivos de credencial.

- [ ] **Step 1:** `claude plugin validate` e `agy plugin validate` no clone: passam.
- [ ] **Step 2:** instalar nos três pelo caminho do clone (comandos da tabela, trocando `lina-ufc/lina-design-system` pelo caminho); `claude plugin list`, `codex plugin list`, `agy plugin list` mostram `lina-design-system` 0.1.0 e a skill.
- [ ] **Step 3:** em cada agente, sessão sem interação numa pasta vazia (`claude -p`, `codex exec`, `agy -p`), pedido: "Use a skill lina-design-system e rode o comando dela com --help; mostre a primeira linha da saída." Anotar se o agente achou o caminho do comando (em especial Codex e Antigravity, sem `${CLAUDE_PLUGIN_ROOT}`). Falhou: ajustar a seção "Comando" da skill e repetir.
- [ ] **Step 4: Teste com agente de fora** (Codex ou Antigravity, o que funcionou no Step 3): pasta vazia, só o pedido "faça uma apresentação de 8 slides sobre o ciclo da água com a marca do LInA". Critério: saem `.pptx`, pasta HTML e PDF na pasta; `git status --porcelain` na cópia instalada do plugin vazio (nenhum arquivo do plugin editado; `node_modules/` ignorado). Renderizar o PDF (`pdftoppm -r 50`) e olhar duas páginas.
- [ ] **Step 5:** remover as instalações feitas na configuração real; escrever o registro; **Commit** — `docs(plano): plano 04 instalação real`.

## Fim do plano

Atualizar `progress.md` a cada tarefa (não em lote), escrever `records/04-plugin-ledger.md` e, no fim, o plano 05 com o que este ensinou. Pendências do dono: push (destrava o job `windows-latest` e a instalação a partir do GitHub), versão do primeiro release, tag `plugin-vX.Y.Z`.
