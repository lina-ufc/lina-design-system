# Plano 02 — Documento

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Os títulos das tarefas usam a palavra inglesa `Task` porque os scripts da skill (`task-brief`) só acham esse formato.

**Goal:** o aluno escreve `<nome>.documento.js` (modelo, metadados e conteúdo) e `lina-design-system documento` gera na pasta dele o `.docx` e o PDF do modelo Relatório, Artigo ou POP, sem mudar a saída do template; `componentes` lista os componentes com as regras do site.

**Architecture:** o gerador Word (`templates/documento-a4/word/build.js`) ganha o gancho `DOC=<arquivo.js>` e a saída `OUT`, como o `build.js` do deck. As capas viram funções de `meta` usadas pelo exemplo do template e pelo documento do aluno; o corpo do aluno é montado com peças (`p.secao`, `p.paragrafo`…) extraídas dos helpers que os modelos já usam. A orquestração (dependências, PDF, cópia) fica em `ferramentas/_documento.mjs`, no mesmo molde de `ferramentas/_deck.mjs`.

**Tech Stack:** Node (ESM nas ferramentas, CommonJS no gerador, `node:test`), `docx`, `fflate` e `sharp` em `templates/documento-a4/word/node_modules`, `wordcraft-cli` (opcional) ou LibreOffice para o PDF.

**Spec:** [`../../../specs/done/2026-11-29-plugin-lina-design-system.md`](../../../specs/done/2026-11-29-plugin-lina-design-system.md), seções "Documento", "Comando", "Windows" e "Verificação".

## Global Constraints

- Nome público: `lina-design-system`. Textos públicos em português do Brasil; erro do usuário sai com código 2, `Erro: …` em uma linha, sem pilha, via `fail()` de `ferramentas/_carregar.mjs`.
- Windows nativo, sem WSL: nada de `sh` no caminho do comando; caminhos com `node:path` e `fileURLToPath`; Python (se usado) com `PYTHONUTF8=1`; `npm` pelo `npm-cli.js` do Node, como `garantirDependencias()` faz hoje.
- Módulo do aluno: CommonJS, `module.exports = { modelo, meta, conteudo }`; `modelo` é `relatorio`, `artigo` ou `pop`; `conteudo` é `(p) => Bloco[]`, onde `p` são as peças.
- Peças, no mínimo (spec): título de seção, parágrafo, lista, tabela, nota, figura com legenda e referências.
- PDF: `wordcraft-cli convert <in.docx> <out.pdf>` se existir, senão LibreOffice (`acharSoffice`, perfil próprio `-env:UserInstallation` por build). Sem nenhum dos dois: código 2 com a linha de `instalacao('libreoffice')`.
- Saídas, sempre as duas: `<nome>.docx` e `<nome>.pdf`, na pasta atual ou em `--saida`; `<nome>` = arquivo sem `.documento.js` (ou sem `.js`). Nada mais é escrito na pasta do aluno.
- Caminhos de imagem no documento do aluno resolvem contra a pasta do arquivo do documento.
- `sh templates/documento-a4/make.sh` gera os mesmos exemplos de antes: `node ferramentas/_ooxml.mjs` sai 0 para os três `.docx` e os três `.dotx` contra a linha de base.
- Nenhuma lista de componentes, layouts ou peças escrita à mão em dois lugares: `componentes` lê os nomes do gerador e o texto das páginas do site.
- Testes: `node --test 'ferramentas/test/*.test.mjs'` (forma glob; a forma diretório falha no Node 26).

## Review Focus

- **Imagem com espaço e acento no nome, numa pasta com espaço e acento**: a figura entra no `.docx` com a proporção da imagem. Teste na Task 5.
- **Erro do aluno** (modelo inválido, campo obrigatório de `meta` faltando, peça inexistente, imagem que não existe): código 2, mensagem em português que diz o que corrigir, sem pilha. Testes nas Tasks 2 e 5.
- **Texto com `&`, `<`, aspas e acentos** em título, parágrafo e célula de tabela: sai igual no `.docx`, sem XML quebrado (`validate.py` passa). Teste na Task 2.
- **Sem `wordcraft-cli`**: o PDF sai pelo LibreOffice, código 0. Teste na Task 5.
- **`.docx` aberto no Word ao gerar de novo** (EBUSY no Windows): código 2 com a mensagem de fechar o arquivo, como no `deck`. Teste na Task 5 (pasta no lugar do arquivo de destino, como em `deck.test.mjs`).

---

### Task 1: Linha de base e saída em `OUT` no gerador Word

**Files:**
- Modify: `templates/documento-a4/word/build.js` (`main()`, linhas ~559-591)

**Interfaces:**
- Produces: `build.js` escreve em `process.env.OUT` quando definido (absoluto via `path.resolve`), senão em `A('out')` como hoje. Nenhum caminho relativo ao `cwd` (o gerador vai rodar com `cwd` na pasta do aluno).

- [ ] **Step 1: Linha de base.** Antes de mudar: `sh templates/documento-a4/make.sh`; copiar `templates/documento-a4/word/out/*.docx` e `*.dotx` para `${TMPDIR}/lina-base-doc/` (anotar o caminho absoluto no relatório). Rodar `make.sh` de novo e `node ferramentas/_ooxml.mjs` entre as duas versões de cada arquivo: esperado 0. Diferença: anotar as partes no relatório e normalizar em `_ooxml.mjs` como na Task 1 do plano 01.
- [ ] **Step 2:** aplicar `OUT` em `main()`.
- [ ] **Step 3: Verificar.** `make.sh` de novo e comparador contra a base: 0 nos seis arquivos. De uma pasta temporária: `OUT=<tmp>/o node <repo>/templates/documento-a4/word/build.js` escreve os seis arquivos em `<tmp>/o/` e nada novo em `word/out/`.
- [ ] **Step 4: Commit** — `feat(documento): build.js do Word escreve em OUT`.

### Task 2: Gancho `DOC=` e peças, modelo Relatório

**Files:**
- Modify: `templates/documento-a4/word/build.js`
- Create: `ferramentas/test/documento-gerador.test.mjs`

**Interfaces:**
- Consumes: `OUT` (Task 1).
- Produces: `DOC=<arquivo.js> OUT=<pasta> node build.js` carrega o módulo do aluno (`require(path.resolve(DOC))`), gera só `<OUT>/documento.docx` (sem `.dotx`, sem os exemplos) e sai 0.
- Produces: `pecas(a)` → objeto com, no mínimo: `secao(texto)` (LINASecao), `subsecao(texto)` (LINASubsecao), `paragrafo(texto)` (LINACorpo), `lista(itens: string[])` (LINALista, numeração `lista`), `tabela({ titulo?, cab: string[], linhas: string[][], fonte?, nota? })` (LINATituloTabela, estilo de tabela do modelo, LINAFonte, LINANota), `nota(texto)` (LINANota), `figura(caminho, legenda, { fonte?, largura? })` (LINAFigura + LINALegenda; altura pela proporção lida com `sharp().metadata()`; `largura` padrão = largura útil da coluna), `referencias(itens: string[])` (título "Referências" + LINAReferencia). Cada peça devolve um `Paragraph`/`Table` ou um array deles; o gerador achata.
- Produces: `p` é um `Proxy`: peça inexistente lança `Error("peça 'x' não existe; peças: <Object.keys(pecas) separados por vírgula>")`.
- Produces: capa do Relatório como função `capaRelatorio(a, meta)`, usada pelo exemplo do template (com o `meta` do exemplo) e pelo documento do aluno. Campos de `meta` do Relatório: `titulo` (obrigatório), `subtitulo`, `rotulo` (padrão `Relatório institucional`), `instituicao`, `local`, `data`, `laboratorio`, `departamento`, `codigo`, `versao`. Ler a capa (`relatorio(a)`, ~:303-318) e o colofão antes: se mostrarem outro campo, acrescentar com nome no mesmo estilo e anotar no relatório. O cabeçalho (`ref`) do aluno = `` `${codigo} · ${titulo}` `` (sem `codigo`: só `titulo`).
- Erros (todos `throw new Error(...)`, a mensagem é o que o aluno vê): `modelo 'x' não existe; use relatorio, artigo ou pop`; `meta.titulo é obrigatório`; imagem que não existe: `imagem 'x' não existe (caminho relativo à pasta do documento)`.
- O exemplo do template continua com o conteúdo de hoje; só a capa (e o colofão, se depender de campos de `meta`) passa a vir de `meta`. Não reescrever o corpo dos exemplos com peças.

- [ ] **Step 1: Testes que falham** (`documento-gerador.test.mjs`, cada um roda `build.js` com `DOC` e `OUT` em pasta temporária e lê `word/document.xml` com jszip de `templates/apresentacao/potx/node_modules`, como `_ooxml.mjs`):
  - `relatorio mínimo`: `meta.titulo = 'P&D <teste> "aspas" ação'`, uma `secao`, um `paragrafo`, uma `lista` de 2, uma `tabela` 2×2 com `&` numa célula, uma `nota`, uma `figura` de `assets/logos-institutions/funcap/funcap-horizontal-cor.png`, `referencias` de 1: sai 0; `document.xml` contém o título com `&amp;` e `&lt;`, `LINASecao`, `LINALista`, `LINANota`, `LINAReferencia`, um `<w:drawing>`; `node ferramentas/_aspecto.mjs` não se aplica a docx — conferir a proporção lendo `wp:extent` (cx/cy) contra a largura/altura do PNG, diferença ≤ 1 %.
  - `peça inexistente`: `conteudo: (p) => [p.foo('x')]`: sai ≠ 0, stderr tem `Error: peça 'foo' não existe; peças:` e `paragrafo`.
  - `modelo inválido`: `modelo: 'tese'`: stderr tem `modelo 'tese' não existe`.
  - `sem título`: `meta: {}`: stderr tem `meta.titulo é obrigatório`.
  - `imagem inexistente`: stderr tem `imagem 'nada.png' não existe`.
- [ ] **Step 2:** `node --test ferramentas/test/documento-gerador.test.mjs` — FAIL.
- [ ] **Step 3:** implementar `pecas`, `capaRelatorio`, o gancho `DOC` (antes do laço dos modelos em `main()`) e as validações.
- [ ] **Step 4:** PASS. `python3 templates/apresentacao/potx/vendor/office/validate.py <tmp>/documento.docx` (Python 3.13) passa.
- [ ] **Step 5: Regressão.** `make.sh` + comparador contra a base da Task 1: 0 nos seis arquivos.
- [ ] **Step 6: Commit** — `feat(documento): gancho DOC= e peças no gerador Word (Relatório)`.

### Task 3: Artigo e POP no gancho `DOC=`

**Files:**
- Modify: `templates/documento-a4/word/build.js`
- Modify: `ferramentas/test/documento-gerador.test.mjs`

**Interfaces:**
- Consumes: `pecas`, gancho `DOC` (Task 2).
- Produces: `capaArtigo(a, meta)` e `capaPop(a, meta)`, no molde de `capaRelatorio`, usadas pelos exemplos do template e pelo aluno.
  - Artigo: `titulo` (obrigatório), `rotulo` (padrão `Artigo`), `autores: { nome, afiliacao }[]` (obrigatório, ≥ 1; os índices ¹ ² saem da ordem das afiliações distintas), `resumo`, `palavrasChave: string[]`, `revista` (cabeçalho da 1ª página, `primeira`), `doi` (rodapé, `rodape` = `` `DOI ${doi}` ``), `tituloCurto` (cabeçalho das demais: `` `${sobrenome do 1º autor} et al. · ${tituloCurto || titulo}` ``; um autor só: sem `et al.`).
  - POP: `titulo` (obrigatório), `numero`, `versao`, `responsavel`, `aplicaSe`, `duracao`, `historico: { versao, data, alteracao }[]`, `relacionados: string[]`, `assinaturas: { elaborado, revisado, aprovado }`. Cabeçalho (`ref`) = `` `${numero} · ${titulo}` ``.
  - Ler as capas (`artigo(a)` ~:376-395, `pop()` ~:462-485 e o fim do POP com histórico e assinaturas) antes; campo que a capa mostra e falta aqui: acrescentar e anotar.
- Produces: peças do POP em `pecas`: `passos(itens: string[])` (LINAPassos/LINAPasso, como no exemplo) e `atencao(texto)` (estilos LINAAtencao*). Disponíveis nos três modelos (o gerador não restringe).
- O corpo do aluno entra onde o corpo do exemplo entra em cada modelo, mantendo seções, colunas e a seção que leva cabeçalho e rodapé (`cabSecao`, `primeira`).

- [ ] **Step 1: Testes que falham:** `artigo mínimo` (2 autores com afiliações diferentes, resumo, 2 palavras-chave, `revista`, `doi`, uma seção e uma referência): sai 0; `document.xml` tem `LINAResumo`, `LINAAutores`, `¹` e `²`; o rodapé (`word/footer*.xml`) contém `DOI 10.1/x`. `pop mínimo` (`numero: 'POP-01'`, 3 passos, 1 atenção, 1 item de histórico): sai 0; tem `LINAPasso` e `LINAAtencao`; o cabeçalho contém `POP-01 ·`. `artigo sem autores`: stderr tem `meta.autores é obrigatório`.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** implementar.
- [ ] **Step 4:** PASS; `validate.py` passa nos dois `.docx`.
- [ ] **Step 5: Regressão.** `make.sh` + comparador: 0 nos seis arquivos.
- [ ] **Step 6: Commit** — `feat(documento): Artigo e POP no gancho DOC=`.

### Task 4: Exemplos e `iniciar documento`

**Files:**
- Create: `exemplos/documento-relatorio.js`, `exemplos/documento-artigo.js`, `exemplos/documento-pop.js`
- Modify: `ferramentas/lina-design-system.mjs` (subcomando `iniciar`, ajuda)
- Modify: `ferramentas/test/lina-design-system.test.mjs`

**Interfaces:**
- Consumes: `meta` e `pecas` das Tasks 2 e 3.
- Produces: cada exemplo é curto (uma página ou duas), conteúdo fictício e neutro, sem nome de pessoa real, grafia "LInA", sem emoji, comentários curtos em PT-BR: o que é `meta` (campos do modelo, quais são obrigatórios), `conteudo(p)` e cada peça usada; a figura usa uma imagem do plugin com comentário dizendo para trocar pelo caminho da imagem do aluno, relativo ao arquivo do documento. Relatório: todas as peças do mínimo da spec. Artigo: resumo, seções, tabela, figura, referências. POP: passos, atenção, tabela, histórico.
- Produces: `iniciar documento [nome] --modelo relatorio|artigo|pop` copia `exemplos/documento-<modelo>.js` para `<cwd>/<nome>.documento.js` (padrão `nome` = `documento`; tirar sufixo `.documento.js`/`.js` do nome, como o `iniciar deck`). Sem `--modelo` ou modelo inválido: código 2, `Erro: escolha o modelo com --modelo relatorio, artigo ou pop`. Arquivo existente: código 2 `já existe`. Imprime o próximo passo: `lina-design-system documento <nome>.documento.js`. Ajuda geral cita o roteiro do documento.

- [ ] **Step 1: Testes que falham:** `iniciar documento rel --modelo relatorio` cria `rel.documento.js` igual ao exemplo; repetir sai 2 `já existe`; sem `--modelo` sai 2 com `--modelo`; `--modelo tese` sai 2.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** escrever os três exemplos e o subcomando.
- [ ] **Step 4:** PASS. Para cada exemplo: `DOC=exemplos/documento-<m>.js OUT=<tmp> node templates/documento-a4/word/build.js` sai 0; converter para PDF (`wordcraft-cli convert`), renderizar (`pdftoppm -r 40 -png`) e olhar as páginas: capa com os campos de `meta`, texto cabendo, figura sem distorção. Problema visual: corrigir o exemplo. Caminho das PNG no relatório.
- [ ] **Step 5: Commit** — `feat(ferramentas): exemplos de documento e iniciar documento`.

### Task 5: `documento` — `.docx` e PDF

**Files:**
- Create: `ferramentas/_documento.mjs`
- Modify: `ferramentas/_deck.mjs` (`garantirDependencias` recebe a pasta do gerador)
- Modify: `ferramentas/lina-design-system.mjs`
- Test: `ferramentas/test/documento.test.mjs`

**Interfaces:**
- Consumes: `acharSoffice`, `acharPrograma`, `rodar`, `instalacao` (`_ambiente.mjs`); `fail` (`_carregar.mjs`); `garantirDependencias` e o molde de `gerarDeck` (`_deck.mjs`: `falha` que limpa a pasta temporária, `limpar` com `maxRetries`, cópia com mensagem de arquivo aberto, erro do gerador lido de `/^Error: (.*)$/m`).
- Produces: `garantirDependencias(gerador = <pasta do potx>)` — mesmo contrato, para qualquer pasta de gerador; `_deck.mjs` continua chamando sem argumento.
- Produces (`_documento.mjs`): `gerarDocumento({ arquivo: string, saida: string }): Promise<{ docx: string, pdf: string }>`, nesta ordem:
  1. conversor de PDF: `acharPrograma('wordcraft-cli')`, senão `acharSoffice()`; nenhum: erro 2 com `instalacao('libreoffice')`;
  2. `garantirDependencias(<repo>/templates/documento-a4/word)`;
  3. pasta temporária própria (`mkdtemp`) como `OUT`;
  4. `node build.js` com `DOC=<arquivo absoluto>`, `OUT`, `cwd` = pasta do arquivo do documento; erro `Error: …` do gerador vira código 2 só com a mensagem;
  5. PDF: `wordcraft-cli convert <OUT>/documento.docx <OUT>/documento.pdf`, ou `soffice --headless -env:UserInstallation=<perfil em OUT> --convert-to pdf --outdir <OUT>`; falha do conversor: código 2 com a saída dele;
  6. copia `<nome>.docx` e `<nome>.pdf` para `saida` (arquivo aberto: mesma mensagem do `deck`); apaga o `OUT`.
- `documento <arquivo> [--saida PASTA]`: imprime os dois caminhos no fim; `--help`.

- [ ] **Step 1: Testes que falham** (`documento.test.mjs`; pulam com `skip` sem LibreOffice e sem `wordcraft-cli`):
  - `relatório gera duas saídas`: pasta `pasta com espaço ç`, `iniciar documento rel --modelo relatorio`, `documento rel.documento.js`: sai 0; `rel.docx` existe e `rel.pdf` começa com `%PDF`.
  - `figura com espaço e acento`: copia o PNG da Funcap para a pasta como `foto ção.png`, troca no documento a imagem por `'foto ção.png'`: sai 0.
  - `peça inexistente`: sai 2, stderr tem `peça 'foo' não existe`, não casa `/^\s+at /m`.
  - `sem wordcraft-cli`: `PATH` só com os diretórios de `node` e do `soffice` (pular sem `soffice`): sai 0 e `rel.pdf` existe.
  - `arquivo de destino travado`: cria uma pasta `rel.docx` na saída: sai 2 com `feche-o`.
  - `artigo e pop`: `iniciar` + `documento` para os dois: saem 0.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** implementar.
- [ ] **Step 4:** PASS; suíte inteira PASS.
- [ ] **Step 5: Verificação visual.** Renderizar `rel.pdf` com `pdftoppm -r 40 -png` e olhar: capa com os campos, estilos do LInA, fontes Outfit (não fallback). `validate.py rel.docx` passa.
- [ ] **Step 6: Regressão.** `sh templates/documento-a4/make.sh` e `sh templates/apresentacao/potx/make.sh`: comparador 0 contra as duas bases.
- [ ] **Step 7: Commit** — `feat(ferramentas): documento gera docx e PDF na pasta do aluno`.

### Task 6: `componentes`

**Files:**
- Modify: `templates/apresentacao/potx/build.js` (modo catálogo)
- Modify: `ferramentas/_deck.mjs` (`catalogoLayouts` lê o novo formato)
- Modify: `capitulos/componentes/*.html` (só o atributo `data-comp` no `<h2>`)
- Create: `ferramentas/_componentes.mjs`
- Modify: `ferramentas/lina-design-system.mjs`
- Test: `ferramentas/test/componentes.test.mjs`

**Interfaces:**
- Produces: o modo `CATALOGO` escreve `{ layouts: Layout[], componentes: string[] }`; `componentes` = `Object.keys(comp)` depois que todo `comp.*` foi atribuído (há atribuições fora do objeto literal, ~:597-613). `catalogoLayouts()` devolve `.layouts` (contrato de `layouts` inalterado).
- Produces: cada fragmento de `capitulos/componentes/` que corresponde a um `comp.*` ganha `data-comp="<nome>"` no `<h2>` (um nome; mais de um: separados por espaço). Correspondência pela seção "Como pedir > Slide" do fragmento. `python3 sistema.py` continua sem link quebrado.
- Produces (`_componentes.mjs`): `lerComponentes(): Componente[]`, com `Componente = { titulo, comp: string[], regra, faca: string[], naoFaca: string[], comoPedir: { slide?, word?, latex? }, pagina }` lido das marcações que existem hoje: `<h2>` (título e `data-comp`), `<p class="regra">`, `<div class="faca">`/`<div class="nao">` (um item por `<li>` ou parágrafo), `<dl class="spec">` com `<dt>Slide|Word|LaTeX</dt><dd>`; texto sem tags e com entidades HTML decodificadas. `pagina` = caminho do fragmento relativo ao repo.
- `componentes`: um bloco por fragmento (título, `comp.*` se houver, Regra, Faça, Não faça, Como pedir por meio), depois a linha `Sem página no site: <nomes>` para `comp.*` sem fragmento (se houver). `--formato json` imprime `{ componentes: Componente[], semPagina: string[] }`.

- [ ] **Step 1: Testes que falham:** `componentes --formato json` sai 0; tem um item com `titulo` `Nota` e `comoPedir.word` contendo `LInA Nota`; tem item com `comp` contendo `declaracao` e `tabela` em algum item; todo nome do catálogo está em algum `comp` ou em `semPagina`; nenhum texto contém `<`. `layouts --formato json` continua igual ao de antes (mesmo teste da Task 5 do plano 01 passa).
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** implementar (ler os nove fragmentos antes de escrever o parser).
- [ ] **Step 4:** PASS; suíte inteira PASS; `python3 sistema.py` sem link quebrado; `make.sh` do deck + comparador 0.
- [ ] **Step 5: Commit** — `feat(ferramentas): componentes com as regras do site`.

## Fim do plano

Atualizar `progress.md` (tarefas, verificação, changelog) e escrever `records/02-documento-ledger.md`. Depois escrever o plano 03 com o que este ensinou.
