# Plano 01 — Comando e deck

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** criar o comando `lina-design-system` com `ambiente`, `layouts`, `iniciar deck` e `deck`, que gera na pasta do aluno o `.pptx`, o deck HTML e o PDF a partir de um arquivo de deck, sem mudar a saída do template.

**Architecture:** um ponto de entrada (`ferramentas/lina-design-system.mjs`) despacha subcomandos para módulos internos com prefixo `_`, como `ferramentas/_carregar.mjs`. O deck reusa o gerador do template (`build.js` com `DECK=`), agora capaz de escrever numa pasta `OUT` temporária. A orquestração é toda em Node, para rodar no Windows sem `sh`.

**Tech Stack:** Node (ESM, `node:test`, `node:child_process`), pptxgenjs, sharp e jszip já instalados em `templates/apresentacao/potx/node_modules`, Python 3 só com a biblioteca padrão (`post.py`, `embed-deck-stage.py`), LibreOffice para o PDF.

**Spec:** [`../../../specs/done/2026-11-29-plugin-lina-design-system.md`](../../../specs/done/2026-11-29-plugin-lina-design-system.md)

## Global Constraints

- Nome do comando e de tudo que é público: `lina-design-system`.
- Textos públicos (ajuda, erros) em português do Brasil; erro do usuário sai com código 2 e a regra explicada, no estilo de `fail()` em `ferramentas/_carregar.mjs`.
- Windows nativo, sem WSL: nada de `sh` no caminho do comando; caminhos com `node:path` e `fileURLToPath` (não `URL.pathname`, que quebra no Windows).
- Python procurado como `python3`, `python`, `py -3`; vale o primeiro que for Python 3. Só biblioteca padrão no caminho do deck.
- LibreOffice procurado no PATH e em `C:\Program Files\LibreOffice\program\soffice.exe` e `/Applications/LibreOffice.app/Contents/MacOS/soffice`.
- Saídas do deck, sempre as três: `<nome>.pptx`, `<nome>-html/` (abre offline) e `<nome>.pdf`, na pasta atual ou em `--saida`.
- Imagem distorcida faz o `deck` falhar. A checagem imprime `distorcidas: N`, como o `aspect.py` de hoje (o `CLAUDE.md` §5 confere essa linha).
- `make.sh` gera os mesmos exemplos de antes: XML das partes idêntico depois de normalizar `docProps/core.xml`.
- O aluno nunca edita arquivos do plugin; nada é escrito na pasta do aluno além das saídas.

## Review Focus

- **Caminho do aluno com espaço e acento** (`C:\Users\João\Meus trabalhos`): imagem relativa ao arquivo do deck deve ser achada e o deck gerado. Teste na Tarefa 7.
- **Layout inexistente ou chave errada no deck**: código 2, mensagem em português e a dica `lina-design-system layouts`, sem pilha de erro. Teste na Tarefa 7.
- **Gerar de novo o mesmo deck**: a pasta `<nome>-html/` é substituída, sem imagens velhas sobrando. Teste na Tarefa 7.
- **Sem `pdftoppm`** (Windows comum): o deck HTML sai sem miniaturas do apresentador, com um aviso, e o comando termina com 0. Teste na Tarefa 7.
- **Dois decks gerados ao mesmo tempo**: cada build usa a própria pasta temporária; os dois terminam com 0. Teste na Tarefa 7.

---

### Tarefa 1: Linha de base e comparador OOXML

**Files:**
- Create: `ferramentas/_ooxml.mjs`
- Test: `ferramentas/test/ooxml.test.mjs`

**Interfaces:**
- Produces: `diferencas(a: string, b: string): Promise<string[]>` — nomes das partes do zip (`.pptx`, `.potx`, `.docx`) cujo conteúdo difere, ignorando `docProps/core.xml`; partes que só existem num lado entram na lista. Como script: `node ferramentas/_ooxml.mjs a b` imprime cada parte diferente e sai com 1 se houver alguma, 0 se não.
- jszip vem de `templates/apresentacao/potx/node_modules` por `createRequire`, como `sharp()` em `_carregar.mjs`.

- [ ] **Step 1: Teste que falha**

`ferramentas/test/ooxml.test.mjs`: monta dois zips com jszip em pasta temporária. Casos: `iguais menos core.xml` → `[]`; `slide1.xml diferente` → `['ppt/slides/slide1.xml']`; `parte só em b` → `['ppt/x.xml']`.

- [ ] **Step 2:** `node --test ferramentas/test/ooxml.test.mjs` — FAIL (módulo não existe).
- [ ] **Step 3:** implementar `diferencas` e o modo script em `ferramentas/_ooxml.mjs`.
- [ ] **Step 4:** `node --test ferramentas/test/ooxml.test.mjs` — PASS.
- [ ] **Step 5: Linha de base.** Com o código ainda sem mudanças: `sh templates/apresentacao/potx/make.sh` (Python 3.13 no PATH, ver `memoria/python-313-checagens.md`). Copiar `templates/apresentacao/potx/out/LINA-Apresentacao.pptx`, `.potx` e `out/html/Apresentacao.dc.html` para `${TMPDIR:-/tmp}/lina-base/`. Rodar `make.sh` de novo e `node ferramentas/_ooxml.mjs` entre as duas versões do `.pptx` e do `.potx`: esperado nenhuma diferença (prova que o build é determinístico). Se houver, anotar as partes no ledger e normalizá-las também em `diferencas`.
- [ ] **Step 6: Commit** — `feat(ferramentas): comparador de partes OOXML`.

### Tarefa 2: Saída em `OUT` e rodapé

**Files:**
- Modify: `templates/apresentacao/potx/build.js` (bloco final, linhas ~771-778, e todo `A('out/...')`)
- Modify: `templates/apresentacao/potx/post.py:10-12`
- Modify: `templates/apresentacao/README.md:125` (linha do `DECK=`)

**Interfaces:**
- Produces: `build.js` escreve `opcoes.json`, `layouts.json`, `html/Apresentacao.dc.html` (com `html/img/`) e `LINA-Apresentacao.pptx` em `process.env.OUT` quando definido, senão em `out/` como hoje. `gen/` continua no lugar.
- Produces: `post.py <pptx>` lê `layouts.json` e `opcoes.json` da pasta do `<pptx>`, não do diretório atual. Texto do rodapé: `FOOT` do ambiente, senão `opcoes.rodape`, senão o texto padrão atual.
- Produces: o módulo `DECK` pode definir `opcoes.rodape` (string).
- Regra nova: `build.js` não usa caminho relativo ao diretório atual para os próprios arquivos (só `A()`), para poder rodar com `cwd` na pasta do aluno.

- [ ] **Step 1:** aplicar as mudanças acima.
- [ ] **Step 2: Verificar que o template não mudou.** `sh templates/apresentacao/potx/make.sh`, depois `node ferramentas/_ooxml.mjs ${TMPDIR:-/tmp}/lina-base/LINA-Apresentacao.pptx templates/apresentacao/potx/out/LINA-Apresentacao.pptx` e o mesmo para `.potx`: sai 0. `diff` do `Apresentacao.dc.html` com a base: vazio.
- [ ] **Step 3: Verificar `OUT` e `cwd`.** De uma pasta temporária qualquer: `OUT=<tmp>/o node <repo>/templates/apresentacao/potx/build.js`, depois `python3 <repo>/templates/apresentacao/potx/post.py <tmp>/o/LINA-Apresentacao.pptx`. Esperado: `<tmp>/o/` com os quatro arquivos e o `.potx`; nada novo em `templates/apresentacao/potx/out/`.
- [ ] **Step 4: Commit** — `feat(apresentacao): build.js escreve em OUT; post.py lê da pasta do pptx`.

### Tarefa 3: Checagem de distorção em Node

**Files:**
- Create: `ferramentas/_aspecto.mjs`
- Test: `ferramentas/test/aspecto.test.mjs`
- Modify: `templates/apresentacao/potx/make.sh:13` (troca `python3 aspect.py …` por `node ../../../ferramentas/_aspecto.mjs …`)
- Delete: `templates/apresentacao/potx/aspect.py`
- Modify: `CLAUDE.md` §5 e `memoria/nunca-distorcer-imagens.md` (onde citam `aspect.py`, passam a citar `ferramentas/_aspecto.mjs`); `templates/apresentacao/README.md:40`.

**Interfaces:**
- Produces: `distorcidas(pptx: string): Promise<{ parte: string, imagem: string, quadro: number, recorte: number }[]>` — mesma regra do `aspect.py`: para cada `<p:pic>` em slides e layouts com imagem PNG ou JPEG, compara a proporção do quadro (`a:ext`) com a proporção da parte usada da imagem (descontando `a:srcRect`); diferença acima da tolerância do `aspect.py` conta. Ler `aspect.py` inteiro antes e portar a regra e a tolerância sem mudar.
- Produces: modo script `node ferramentas/_aspecto.mjs <pptx>` imprime `distorcidas: N` (e uma linha por imagem distorcida antes) e sai com 1 se N > 0.

- [ ] **Step 1: Teste que falha.** `ferramentas/test/aspecto.test.mjs` gera dois `.pptx` com pptxgenjs numa pasta temporária, usando uma imagem 200 × 100: `imagem 2:1 em quadro 2:1` → `[]`; `imagem 2:1 esticada em quadro 1:1` → 1 item com `parte` em `ppt/slides/`.
- [ ] **Step 2:** `node --test ferramentas/test/aspecto.test.mjs` — FAIL.
- [ ] **Step 3:** implementar `ferramentas/_aspecto.mjs` (jszip e sharp por `createRequire`, como em `_carregar.mjs`).
- [ ] **Step 4:** teste PASS. Rodar `python3 templates/apresentacao/potx/aspect.py` e `node ferramentas/_aspecto.mjs` nos dois `.pptx` do teste e no exemplo do template: mesmo N nos três.
- [ ] **Step 5:** trocar a linha do `make.sh`, apagar `aspect.py`, atualizar as citações. `sh templates/apresentacao/potx/make.sh` imprime `distorcidas: 0`.
- [ ] **Step 6: Commit** — `refactor(apresentacao): checagem de distorção em Node`.

### Tarefa 4: Comando e `ambiente`

**Files:**
- Create: `ferramentas/lina-design-system.mjs`
- Create: `ferramentas/_ambiente.mjs`
- Test: `ferramentas/test/ambiente.test.mjs`, `ferramentas/test/lina-design-system.test.mjs`

**Interfaces:**
- Produces (`_ambiente.mjs`):
  - `acharPrograma(nome: string, { path?: string, locais?: string[] } = {}): string | null` — caminho absoluto do executável no `path` (padrão `process.env.PATH`; no Windows tenta as extensões de `PATHEXT`) ou no primeiro de `locais` que existir.
  - `acharPython(opts?): { cmd: string, args: string[] } | null` — tenta `python3`, `python`, `py` com `['-3']`; aceita o primeiro cujo `--version` comece com `Python 3`.
  - `acharSoffice(opts?): string | null` — `soffice` no PATH, depois os locais padrão das Global Constraints.
  - `rodar(cmd: string, args: string[], opts?: SpawnSyncOptions): { status: number, stdout: string, stderr: string }` — `spawnSync` com `encoding: 'utf8'`; no Windows usa `shell: true` só para `.cmd`/`.bat` (caso do `npm`).
  - `instalacao(programa: 'node' | 'python' | 'libreoffice' | 'git', plataforma = process.platform): string` — o comando de instalação: Windows `winget install OpenJS.NodeJS.LTS` / `Python.Python.3.13` / `TheDocumentFoundation.LibreOffice` / `Git.Git`; macOS `brew install node` / `python` / `--cask libreoffice` / `git`; Linux `sudo apt install nodejs` / `python3` / `libreoffice` / `git`.
- Produces (`lina-design-system.mjs`): despacho `lina-design-system <subcomando> [args]`. Sem argumentos ou `--help`: ajuda curta com o roteiro (`ambiente`, `iniciar deck`, editar o arquivo, `deck`) e a lista de subcomandos deste plano. Subcomando desconhecido: código 2, `Erro: subcomando 'x' não existe. Veja lina-design-system --help`. Cada subcomando aceita `--help`.
- `ambiente`: uma linha por item (Node com versão, Python 3, LibreOffice, Git; opcionais `wordcraft-cli` e `pdftoppm`) com `ok` ou `falta`; para cada obrigatório que falta, a linha de instalação. Sai com 0 se tudo obrigatório existe, 2 se não. No Windows, se faltarem vários, imprime também a linha única `winget install …` com todos os que faltam.

- [ ] **Step 1: Testes que falham.** `ambiente.test.mjs`: `acharPrograma('node')` não é `null`; `acharPrograma('node', { path: '', locais: [] })` é `null`; `acharSoffice({ path: '', locais: [] })` é `null`; `instalacao('libreoffice', 'win32')` contém `winget install TheDocumentFoundation.LibreOffice`. `lina-design-system.test.mjs`: sem argumentos sai 0 e a saída contém `iniciar deck`; `lina-design-system xyz` sai 2 com `não existe`; `ambiente` sai 0 ou 2 e a saída contém `Node`.
- [ ] **Step 2:** `node --test ferramentas/test/ambiente.test.mjs ferramentas/test/lina-design-system.test.mjs` — FAIL.
- [ ] **Step 3:** implementar os dois módulos.
- [ ] **Step 4:** testes PASS; `node --test ferramentas/test/` inteiro PASS.
- [ ] **Step 5: Commit** — `feat(ferramentas): comando lina-design-system e subcomando ambiente`.

### Tarefa 5: `layouts` lido do gerador

**Files:**
- Modify: `templates/apresentacao/potx/build.js` (bloco final: modo catálogo)
- Create: `ferramentas/_deck.mjs` (começa aqui; a Tarefa 7 completa)
- Modify: `ferramentas/lina-design-system.mjs`
- Test: `ferramentas/test/lina-design-system.test.mjs`

**Interfaces:**
- Produces: `CATALOGO=<arquivo.json> node build.js` escreve o catálogo e sai sem gerar `.pptx` nem HTML (e sem gerar ativos, se `defineLayouts()` não depender deles; se depender, gera e segue). Formato: `[{ nome: string, faixa?: [number, number], unidade?: string, padrao?: number, espacos: string[] }]`, um item por família de `FAM` (espaços da variação `padrao`) e um por layout fixo de `PEND`; nomes antigos de `ALIAS` fora.
- Produces (`_deck.mjs`): `catalogoLayouts(): Layout[]` — roda o modo catálogo com `node` num arquivo temporário e devolve o JSON. Roda `npm ci` antes se faltar `node_modules` (ver Tarefa 7, `garantirDependencias`).
- `layouts`: tabela legível (nome, faixa com unidade, espaços separados por vírgula); `--formato json` imprime o JSON.

- [ ] **Step 1: Teste que falha.** `layouts --formato json` sai 0; o JSON tem `1.2 Capa` com `Título` em `espacos`; tem `2.2 Colunas` com `faixa`; não tem `1.7 Seção` (nome antigo).
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** implementar modo catálogo, `catalogoLayouts` e o subcomando.
- [ ] **Step 4:** PASS. Conferir à mão que os nomes do JSON batem com a tabela "Layouts" de `templates/apresentacao/README.md`; divergência vai para o ledger.
- [ ] **Step 5:** `sh templates/apresentacao/potx/make.sh` e comparador contra a base: 0 diferenças.
- [ ] **Step 6: Commit** — `feat(ferramentas): layouts lidos do gerador`.

### Tarefa 6: `iniciar deck` e exemplo mínimo

**Files:**
- Create: `exemplos/deck-minimo.js`
- Modify: `ferramentas/lina-design-system.mjs`
- Test: `ferramentas/test/lina-design-system.test.mjs`

**Interfaces:**
- Consumes: a assinatura do módulo `DECK` em `build.js:554` (`{ pres, s, ic, icon, A, C, F, … comp, opcoes }`).
- Produces: `exemplos/deck-minimo.js` (CommonJS, `module.exports = ({ s, comp, opcoes, A }) => { … }`): define `opcoes.rodape`, e seis slides: capa (`1.2 Capa`), sumário, abertura de seção, um de conteúdo com imagem (usa `A('gen/provisoria.png')`, com comentário dizendo para trocar pelo caminho da imagem do aluno, relativo ao arquivo do deck), um com componente (`comp.declaracao` ou `comp.tabela`), encerramento. Comentários curtos explicando `s('<layout>', fill)`, `itens`, `notas` e onde ver os layouts (`lina-design-system layouts`).
- Produces: `iniciar deck [nome]` copia o exemplo para `<cwd>/<nome>.deck.js` (padrão `apresentacao`); arquivo existente: código 2, `Erro: <arquivo> já existe`. Imprime o próximo passo: `lina-design-system deck <nome>.deck.js`.

- [ ] **Step 1: Teste que falha.** Em pasta temporária: `iniciar deck seminario` sai 0 e cria `seminario.deck.js` igual a `exemplos/deck-minimo.js`; a segunda chamada sai 2 com `já existe`.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** escrever o exemplo e o subcomando.
- [ ] **Step 4:** PASS. `DECK=exemplos/deck-minimo.js OUT=<tmp> node templates/apresentacao/potx/build.js` gera 6 slides sem erro.
- [ ] **Step 5: Commit** — `feat(ferramentas): iniciar deck e exemplo mínimo`.

### Tarefa 7: `deck` — `.pptx`, HTML e PDF

**Files:**
- Modify: `ferramentas/_deck.mjs`
- Modify: `ferramentas/lina-design-system.mjs`
- Test: `ferramentas/test/deck.test.mjs`

**Interfaces:**
- Consumes: `acharPython`, `acharSoffice`, `acharPrograma`, `rodar`, `instalacao` (Tarefa 4); `distorcidas` (Tarefa 3); `OUT`, `opcoes.rodape`, `FOOT` (Tarefa 2).
- Produces (`_deck.mjs`):
  - `garantirDependencias(): void` — `npm ci --no-audit --no-fund` em `templates/apresentacao/potx` se faltar `node_modules`, com a linha `Instalando dependências do gerador (só na primeira vez)…` em stderr.
  - `gerarDeck({ arquivo: string, saida: string, rodape?: string }): Promise<{ pptx: string, html: string, pdf: string }>` — nesta ordem:
    1. confere Python e LibreOffice; falta algum: erro 2 com a linha de `instalacao` (o PDF é obrigatório);
    2. `garantirDependencias()`;
    3. pasta temporária própria (`mkdtemp`) como `OUT`;
    4. `node build.js` com `DECK=<arquivo absoluto>`, `OUT`, `cwd` = pasta do arquivo do deck (imagens relativas ao deck funcionam);
    5. `node vendor/apply_theme.js <OUT>/LINA-Apresentacao.pptx theme.json` com `NODE_PATH` = `node_modules` do gerador e `cwd` do gerador;
    6. `post.py <OUT>/LINA-Apresentacao.pptx` com `FOOT` (se `rodape`) e `LINA_FONTS=<repo>/assets/fonts`;
    7. `distorcidas`; se houver, erro 2 listando as imagens;
    8. PDF: `soffice --headless --convert-to pdf --outdir <OUT> <pptx>`;
    9. pasta HTML: os mesmos arquivos que `make.sh` (linhas 21-30) e `downloads/empacotar.py` juntam para o pacote HTML — o `.dc.html` (renomeado `<nome>.html`), `img/` só com as imagens usadas, `deck-stage.js`, `support.js`, `vendor/react*.js`, `fonts.css`, `apresentador.js`, `transicao.js`, `lina-geometry.js`, `lina-dither-field.js`, as cinco fontes com as licenças, e `embed-deck-stage.py` aplicado; miniaturas `img/miniaturas/s-NN.jpg` com `pdftoppm -jpeg -scale-to 960` se existir, senão aviso `Sem pdftoppm: deck HTML sem miniaturas no modo apresentador.`;
    10. copia para `saida`: `<nome>.pptx`, `<nome>.pdf`, e `<nome>-html/` (apaga a pasta antiga antes); apaga o `OUT`.
  - `<nome>` = nome do arquivo sem `.deck.js` (ou sem `.js`).
  - Erro do `build.js` com `não existe` ou `não é espaço de`: código 2, a mensagem do gerador (sem pilha) e `Veja os layouts com: lina-design-system layouts`.
- `deck <arquivo> [--rodape TEXTO] [--saida PASTA]`: imprime os três caminhos no fim.

- [ ] **Step 1: Testes que falham** (`ferramentas/test/deck.test.mjs`; pulam com `skip` se não houver LibreOffice):
  - `deck mínimo gera três saídas`: pasta temporária com nome `pasta com espaço ç`, `iniciar deck aula`, `deck aula.deck.js`: sai 0; existem `aula.pptx` (6 slides em `ppt/slides/`), `aula.pdf` (começa com `%PDF`), `aula-html/aula.html`; `distorcidas(aula.pptx)` é `[]`.
  - `imagem relativa ao deck`: copia `assets/logos-institutions/funcap/funcap-horizontal-cor.png` para a pasta como `foto.png`, troca no deck o `A('gen/provisoria.png')` por `'foto.png'`: sai 0.
  - `layout inexistente`: deck com `s('9.9 Nada', {})`: sai 2, stderr contém `não existe` e `lina-design-system layouts`, não contém `at `.
  - `gerar de novo limpa o HTML`: cria `aula-html/velho.png`, roda `deck` de novo: `velho.png` não existe.
  - `sem pdftoppm`: `PATH` com só os diretórios de `node`, do Python e do `soffice`: sai 0, stderr contém `Sem pdftoppm`, `aula-html/aula.html` existe (pular no Windows).
  - `dois decks ao mesmo tempo`: duas pastas, dois `deck` com `spawn` em paralelo: os dois saem 0.
- [ ] **Step 2:** `node --test ferramentas/test/deck.test.mjs` — FAIL.
- [ ] **Step 3:** implementar `gerarDeck`, `garantirDependencias` e o subcomando.
- [ ] **Step 4:** PASS; `node --test ferramentas/test/` inteiro PASS.
- [ ] **Step 5: Verificação visual.** Abrir `aula-html/aula.html` por `file://` no Chrome (não no navegador do VS Code, ver `memoria/deck-fora-do-browser-vscode.md`): os seis slides aparecem, trama anima, fontes Outfit. Renderizar `aula.pdf` com `pdftoppm -r 40` e olhar as páginas. `python3 templates/apresentacao/potx/vendor/office/validate.py aula.pptx` (Python 3.13) passa.
- [ ] **Step 6: Regressão do template.** `sh templates/apresentacao/potx/make.sh` e comparador contra a base: 0 diferenças; `distorcidas: 0`.
- [ ] **Step 7: Commit** — `feat(ferramentas): deck gera pptx, HTML e PDF na pasta do aluno`.

## Fim do plano

Atualizar `progress.md` (tarefas, verificação que rodou, changelog) e escrever `records/01-comando-e-deck-ledger.md`. Depois escrever o plano 02 com o que este ensinou.
