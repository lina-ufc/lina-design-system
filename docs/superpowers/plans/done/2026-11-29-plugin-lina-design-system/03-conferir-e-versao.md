# Plano 03 — Conferir e versão

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Os títulos das tarefas usam a palavra inglesa `Task` porque os scripts da skill (`task-brief`) só acham esse formato.

**Goal:** fechar o comando `lina-design-system`: `cores`, `textura` e `imagem` pelo comando; `conferir <arquivo>` com checagens e PNG das páginas para o agente olhar; `versao` e o aviso diário de versão nova.

**Architecture:** `cores`/`textura`/`imagem` repassam para `ferramentas/textura.mjs` e `ferramentas/imagem.mjs` sem mudar flags. `conferir` reusa `distorcidas()` (`ferramentas/_aspecto.mjs`, estendida a `.docx`), os conversores de PDF de `_documento.mjs`/`_deck.mjs` e `pdftoppm`/`wordcraft-cli render` para as páginas. A versão vem de um `plugin.json` na raiz (fonte única; o plano 04 completa os manifestos); `ferramentas/_versao.mjs` compara com a publicada no GitHub e o comando imprime o aviso no fim de qualquer subcomando, no máximo uma vez por dia.

**Tech Stack:** Node (ESM, `node:test`, `fetch` nativo, `node:http` só nos testes), `jszip` e `sharp` de `templates/apresentacao/potx/node_modules`, `pdftoppm` (opcional), `wordcraft-cli` (opcional), LibreOffice.

**Spec:** [`../../../specs/done/2026-11-29-plugin-lina-design-system.md`](../../../specs/done/2026-11-29-plugin-lina-design-system.md), seções "Comando", "Windows", "Atualizações", "Verificação".

## Global Constraints

- Nome público: `lina-design-system`. Textos públicos em português do Brasil; erro do usuário sai com código 2, `Erro: …` em uma linha, sem pilha, via `fail()` de `ferramentas/_carregar.mjs`.
- Windows nativo, sem WSL: nada de `sh` no caminho do comando; caminhos com `node:path`/`fileURLToPath`; programas achados com `acharPrograma` (PATHEXT) e rodados com `rodar` (`_ambiente.mjs`).
- `cores`, `textura …`, `imagem …`: repassam para as ferramentas que já existem, sem mudar flags (spec).
- Render de páginas: `pdftoppm` se existir; senão `wordcraft-cli render` (documento); senão avisa e pula (spec, seção Windows). Pular não é erro.
- Aviso de versão: no máximo uma vez por dia; lê `plugin.json` da branch `main` por HTTPS, sem dados do usuário; versão nova imprime só a versão e o comando de atualização do agente detectado (sem detecção, os três); sem rede, silêncio (spec, seção Atualizações).
- Comandos de atualização (spec): Claude Code `/plugin marketplace update lina-design-system`; Codex e Antigravity CLI atualizam reinstalando (`codex plugin marketplace add lina-ufc/lina-design-system`; `agy plugin install https://github.com/lina-ufc/lina-design-system`). Ficam numa constante só em `_versao.mjs`; o plano 04 confere com a instalação real.
- Saída JSON (`layouts`, `componentes`, `--formato json`) nunca recebe o aviso: o aviso vai para stderr.
- Nenhuma lista de subcomandos escrita à mão em dois lugares: a ajuda sai de `SUBCOMANDOS`.
- Testes: `node --test 'ferramentas/test/*.test.mjs'` (forma glob). Nenhum teste acessa a rede de verdade: URL da versão publicada por variável de ambiente `LINA_VERSAO_URL`, servida por `node:http` local no teste.
- `progress.md` atualizado a cada tarefa, quando a checagem dela passa (lição do plano 02).

## Review Focus

- **Sem rede ou GitHub lento**: o comando não trava nem imprime erro; o aviso some. Teste na Task 5 (URL para porta fechada; servidor que não responde, com tempo-limite ≤ 2 s).
- **Arquivo do aluno com espaço e acento no nome** (`conferir 'apresentação final.pptx'`): PNG saem e os caminhos impressos funcionam. Teste na Task 3.
- **Sem `pdftoppm` e sem `wordcraft-cli`** (Windows comum): `conferir` faz as checagens, avisa que pulou as páginas e sai 0 (ou 1 se a checagem achou problema). Teste na Task 3.
- **Imagem distorcida dentro de `.docx`** (aluno trocou a imagem no Word e esticou): `conferir` acusa, com o nome da imagem. Teste na Task 2.
- **Saída JSON com versão nova publicada**: `layouts --formato json` continua JSON válido no stdout. Teste na Task 5.

---

### Task 1: `cores`, `textura` e `imagem` pelo comando

**Files:**
- Modify: `ferramentas/lina-design-system.mjs` (`SUBCOMANDOS`, ajudas)
- Test: `ferramentas/test/lina-design-system.test.mjs`

**Interfaces:**
- Produces: `cores` = `textura.mjs --list-colors`; `textura …` e `imagem …` rodam `ferramentas/textura.mjs`/`imagem.mjs` com os mesmos argumentos (`process.execPath`, `stdio: 'inherit'`, código de saída repassado). Caminhos relativos (`foto.jpg`, `--out x.svg`) valem contra a pasta atual do aluno. `--help` de `textura`/`imagem` mostra a linha `Uso:` do topo de cada ferramenta (lida do arquivo, não copiada).

- [ ] **Step 1: Testes que falham:** `cores` sai 0 e o stdout é igual ao de `node ferramentas/textura.mjs --list-colors`; `textura --mode field --seed 7 --width 100 --height 100 --cells 10 --colors creme,ferro --out t.svg` numa pasta temporária cria `t.svg` lá; `imagem` com foto inexistente sai 2 com `foto não encontrada`; `textura --help` contém `--mode`.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** implementar (função única `repassar(arquivo)` para os três).
- [ ] **Step 4:** PASS; suíte inteira PASS.
- [ ] **Step 5: Commit** — `feat(ferramentas): cores, textura e imagem pelo comando`.

### Task 2: Distorção em `.docx`

**Files:**
- Modify: `ferramentas/_aspecto.mjs`
- Test: `ferramentas/test/aspecto.test.mjs`

**Interfaces:**
- Consumes: `distorcidas(pptx)` de hoje (plano 01).
- Produces: `distorcidas(arquivo)` aceita `.pptx` e `.docx` (pela extensão, sem diferenciar maiúsculas) e devolve a mesma forma de hoje, um item por imagem distorcida com o nome da parte de mídia. No `.docx`: cada `<w:drawing>` com `a:blip r:embed` → mídia em `word/_rels/document.xml.rels`; proporção de `wp:extent` (cx/cy) contra largura/altura da mídia (`sharp().metadata()`, com orientação EXIF ≥ 5 trocando largura e altura); com `a:srcRect`, descontar o recorte como no `.pptx`. Mesma tolerância do `.pptx`. Outra extensão: `Error('conferir aceita .pptx, .docx ou .pdf')`.

- [ ] **Step 1: Testes que falham:** `.docx` gerado com `DOC=` (exemplo do relatório) dá `[]`; o mesmo `.docx` com `cx` de uma imagem dobrado (editado com jszip no teste) dá 1 item com o nome da mídia; `.pptx` de hoje continua dando `[]` (teste existente).
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** implementar.
- [ ] **Step 4:** PASS; `sh templates/apresentacao/potx/make.sh` imprime `distorcidas: 0`.
- [ ] **Step 5: Commit** — `feat(ferramentas): checagem de distorção em docx`.

### Task 3: `conferir`

**Files:**
- Create: `ferramentas/_conferir.mjs`
- Modify: `ferramentas/lina-design-system.mjs`
- Test: `ferramentas/test/conferir.test.mjs`

**Interfaces:**
- Consumes: `distorcidas` (Task 2); `acharPrograma`, `acharSoffice`, `rodar` (`_ambiente.mjs`); `limpar` (`_deck.mjs`); o conversor de PDF de `_documento.mjs` (wordcraft-cli, senão LibreOffice com perfil próprio). Se a escolha do conversor estiver dentro de `gerarDocumento`, extrair `converterPdf(docx, pasta): string` e usar nos dois, sem duplicar.
- Produces: `conferir(arquivo, { saida? }): Promise<{ problemas: string[], paginas: string[], aviso?: string }>`:
  1. Checagens: `.pptx`/`.docx` → `distorcidas`, cada item vira `imagem distorcida: <mídia>`; `.pdf` → nenhuma.
  2. Páginas: PDF (o próprio `.pdf`; senão converte para uma pasta temporária: `.pptx` pelo LibreOffice, `.docx` pelo conversor do documento) → `pdftoppm -r 50 -png <pdf> <saida>/p`; sem `pdftoppm` e arquivo `.docx` com `wordcraft-cli`: `wordcraft-cli info` (páginas) e `wordcraft-cli render <docx> <saida>/p-N.png --page N --scale 0.5` por página; senão `aviso` = `sem pdftoppm nem wordcraft-cli: páginas não renderizadas. <instalacao('poppler')>` e `paginas` = `[]`. Sem LibreOffice para converter `.pptx`: mesmo caminho do aviso.
  3. `saida` padrão: pasta nova `lina-conferir-<nome>` em `os.tmpdir()` (a pasta do aluno não recebe nada). Pasta temporária de conversão apagada no fim.
- Linha de comando: `conferir <arquivo> [--saida PASTA]`. Imprime `Problema: …` (uma linha cada), o aviso se houver, e os caminhos absolutos das PNG, um por linha. Código: 0 sem problema, 1 com problema, 2 erro do usuário (arquivo inexistente, extensão).
- `instalacao('poppler')`: acrescentar em `_ambiente.mjs` se não existir (Windows `winget install oschwartz10612.Poppler`, macOS `brew install poppler`, Linux `sudo apt install poppler-utils`); conferir o id do winget com `winget search poppler` se houver Windows à mão, senão anotar no relatório.

- [ ] **Step 1: Testes que falham** (pulam quando falta o programa que exercitam):
  - `pptx`: `iniciar deck` + `deck` numa pasta `pasta ç`, arquivo `apresentação final.deck.js`; `conferir 'apresentação final.pptx'` sai 0, imprime ≥ 1 caminho `.png` e cada um existe; nada novo na pasta do aluno além do que `deck` gerou.
  - `docx`: `iniciar documento` + `documento`; `conferir rel.docx` sai 0 e imprime PNG.
  - `pdf`: `conferir rel.pdf` sai 0 e imprime PNG.
  - `distorcida`: `.docx` com `cx` dobrado (como na Task 2): sai 1 com `Problema: imagem distorcida`.
  - `sem render`: `PATH` só com `dirname(process.execPath)`: sai 0, stderr ou stdout com `páginas não renderizadas`.
  - `extensão`: `conferir x.txt` sai 2 com `.pptx, .docx ou .pdf`; arquivo inexistente sai 2.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** implementar.
- [ ] **Step 4:** PASS; suíte inteira PASS. Olhar as PNG de um `pptx` e de um `docx` (Read) e anotar no relatório.
- [ ] **Step 5: Commit** — `feat(ferramentas): conferir com checagens e páginas em PNG`.

### Task 4: `plugin.json` e `versao`

**Files:**
- Create: `plugin.json` (raiz)
- Create: `ferramentas/_versao.mjs`
- Modify: `ferramentas/lina-design-system.mjs`
- Test: `ferramentas/test/versao.test.mjs`

**Interfaces:**
- Produces: `plugin.json` = `{ "name": "lina-design-system", "version": "0.1.0", "description": "<uma frase em PT-BR>" }`. Fonte única da versão; o plano 04 acrescenta os campos que cada plataforma pede.
- Produces (`_versao.mjs`):
  - `versaoInstalada(): string` (lê `plugin.json` da raiz do plugin).
  - `compararVersoes(a, b): -1 | 0 | 1` (semver `X.Y.Z`; pré-release fora do escopo).
  - `versaoPublicada({ url = process.env.LINA_VERSAO_URL ?? 'https://raw.githubusercontent.com/lina-ufc/lina-design-system/main/plugin.json', tempo = 2000 } = {}): Promise<string | null>` — `fetch` com `AbortSignal.timeout(tempo)`, sem cabeçalho além do padrão; qualquer falha → `null`.
  - `ATUALIZAR = { 'Claude Code': '/plugin marketplace update lina-design-system', Codex: 'codex plugin marketplace add lina-ufc/lina-design-system', 'Antigravity CLI': 'agy plugin install https://github.com/lina-ufc/lina-design-system' }`.
  - `agenteDetectado(env = process.env): string | null` — `CLAUDE_PLUGIN_ROOT` → `Claude Code`; Codex e Antigravity: a variável que cada um define, se a documentação disser (anotar fonte no relatório); senão `null`.
  - `mensagemAtualizacao(nova, agente): string[]` — com agente: `lina-design-system <nova> disponível. Para atualizar no <agente>: <comando>`; sem agente: a primeira frase e uma linha por agente de `ATUALIZAR`.
- `versao`: imprime `lina-design-system <instalada>`; se a publicada for maior, as linhas de `mensagemAtualizacao`; publicada igual: `está na versão mais nova`; `null`: `não consegui ver a versão publicada (sem rede?)`. Sai 0 nos três casos.

- [ ] **Step 1: Testes que falham:** `compararVersoes('1.2.0','1.10.0') === -1`, `('2.0.0','1.9.9') === 1`, `('1.0.0','1.0.0') === 0`; servidor `node:http` local devolvendo `{"version":"9.9.9"}` com `LINA_VERSAO_URL`: `versao` imprime `9.9.9 disponível` e os três comandos; com `CLAUDE_PLUGIN_ROOT=/x` só a linha do Claude Code; servidor com a versão instalada: `mais nova`; URL `http://127.0.0.1:1/`: `sem rede?`, código 0.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** implementar.
- [ ] **Step 4:** PASS; suíte inteira PASS.
- [ ] **Step 5: Commit** — `feat(ferramentas): plugin.json e versao`.

### Task 5: Aviso diário de versão nova

**Files:**
- Modify: `ferramentas/lina-design-system.mjs`
- Modify: `ferramentas/_versao.mjs`
- Test: `ferramentas/test/versao.test.mjs`

**Interfaces:**
- Consumes: Task 4.
- Produces: `avisoDiario({ arquivo = join(os.tmpdir(), 'lina-design-system-versao.json'), agora = Date.now(), ...opcoesDeVersaoPublicada }): Promise<string[]>` — se o arquivo diz que a última consulta foi há menos de 24 h, devolve `[]` sem rede; senão consulta `versaoPublicada`, grava `{ consultadoEm: agora }` (falha ao gravar é ignorada) e devolve `mensagemAtualizacao` quando a publicada for maior, senão `[]`.
- No comando: a consulta roda depois que o subcomando termina e as linhas saem em stderr (mudado na revisão final: `spawnSync` trava o laço e o tempo-limite vencia durante o subcomando); não roda em `versao` (que já mostra), com `--help` nem quando `LINA_SEM_AVISO=1` (usado pela suíte para não poluir os outros testes: definir no ambiente dos testes que rodam o comando, num ponto só se houver helper comum). Erro do subcomando (código 2) não imprime aviso.

- [ ] **Step 1: Testes que falham:** servidor com `9.9.9` e arquivo de controle novo numa pasta temporária (via variável `LINA_VERSAO_ARQUIVO` ou parâmetro): `ambiente` termina com a linha `9.9.9 disponível` no stderr; segunda chamada logo em seguida não consulta o servidor (contador de requisições = 1); `layouts --formato json` com versão nova: stdout é JSON válido e o aviso está no stderr; servidor que nunca responde: comando termina em menos de 4 s, sem aviso; porta fechada: sem aviso, código do subcomando inalterado.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** implementar.
- [ ] **Step 4:** PASS; suíte inteira PASS.
- [ ] **Step 5: Commit** — `feat(ferramentas): aviso diário de versão nova`.

## Fim do plano

Atualizar `progress.md` a cada tarefa (não em lote), escrever `records/03-conferir-e-versao-ledger.md` e, no fim, o plano 04 com o que este ensinou. Push, tag e release ficam com o dono.
