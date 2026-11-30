# Plugin lina-design-system para agentes de IA

Data: 2026-11-29. Estado: aprovada pelo usuário em 2026-11-29.

## Intenção

O site do LInA já serve quem faz as peças à mão: o aluno baixa o template `.pptx` ou o modelo Word e trabalha neles. Isso continua como está.

Para quem usa agente de IA com terminal, o LInA quer um modo prático. O aluno instala o **plugin lina-design-system** uma vez, abre o agente na pasta do próprio trabalho e pede a peça ("faça uma apresentação de 8 slides sobre X"). O agente sabe as regras da marca, usa os layouts e componentes do sistema e entrega os arquivos prontos. O aluno se concentra no conteúdo e decide se continua editando à mão (DeckCraft, WordCraft, PowerPoint, Word) ou se usa os arquivos como saíram.

Público: alunos, a maioria em Windows; poucos em macOS e Linux. Peças: slides e documentos.

Regra de organização: **todas as instruções ficam na página do site**. Quem chega à página "Para agentes" encontra ali, sem abrir outro arquivo, como instalar, usar e atualizar. Os arquivos do repositório (`AGENTS.md`, skill) são para o agente, não para o aluno.

Regra de nome: o plugin se chama **lina-design-system** em todas as referências: nome do plugin em cada plataforma, nome do marketplace, nome da skill, nome do comando de linha e textos do site.

## Situação atual

- Não há porta de entrada neutra para agentes. `CLAUDE.md` traz regras internas da equipe; `SKILL.md` é um índice no formato de skill (nome `lina-design`).
- Deck próprio já é possível com `DECK=arquivo.js node build.js` (`templates/apresentacao/potx/build.js:554`), mas só um README menciona; não há exemplo. O `build.js` é a fonte única do deck: cada slide é definido uma vez e dele saem o `.pptx` e o deck HTML; o PDF sai do `.pptx` pelo LibreOffice.
- O gerador Word (`templates/documento-a4/word/build.js`) reproduz em código o HTML de referência (`DocumentoA4-*.dc.html`) e tem o conteúdo dos três modelos dentro do código, sem gancho para conteúdo de fora.
- A seção 12.2 do site (`capitulos/recursos/2-para-agentes.html`) lista arquivos e comandos soltos, sem roteiro.

## Objetivos

1. Instalação em um passo nos três agentes com terminal mais usados, a partir do repositório no GitHub, sem clone manual.
2. Deck do aluno com as três saídas, sempre: `.pptx`, deck HTML (pasta que abre offline) e PDF. Todas da mesma definição, pelo `build.js`, como no template.
3. Documento do aluno (Relatório, Artigo, POP): `.docx` e PDF, com estilos, capa e componentes do modelo.
4. Os arquivos saem na pasta do aluno, nunca dentro do plugin.
5. Funciona no Windows nativo, sem WSL, além de macOS e Linux.
6. Quem instalou fica sabendo quando há versão nova e como atualizar.
7. A página "Para agentes" do site traz todas as instruções.

## Não objetivos

- Agentes só de chat (ChatGPT, Gemini e Claude na web).
- Publicar no npm ou nos diretórios oficiais de plugins (Anthropic, OpenAI, Google). A instalação é pelo repositório.
- Pôster, banner e redes sociais.
- Saída LaTeX para o aluno. `lina.cls` continua para quem já usa.
- Gerar slides pela suíte ArtCraft (o DeckCraft não tem linha de comando).
- Portar `post.py` para Node na primeira versão (ver Pré-requisitos).

## Antiobjetivos (falha mesmo que funcione)

- A peça fugir do template: layout inventado, cor fora da paleta, imagem distorcida.
- O aluno ou o agente editar arquivos do plugin (`build.js`, templates) para fazer o trabalho.
- Instruções espalhadas: o aluno precisar abrir o README, o `AGENTS.md` ou o GitHub para saber instalar ou atualizar.
- Lista de layouts ou cores escrita à mão em mais de um lugar.
- Um nome diferente de lina-design-system para o plugin em qualquer lugar.

## Abordagens consideradas

- **A. Camada fina** (`AGENTS.md`, exemplos e scripts no repositório clonado): barata, mas o aluno clona o repositório e trabalha dentro dele.
- **B. Linha de comando única** (escolhida): um comando com ajuda descobrível, que separa o trabalho do aluno do sistema e lê layouts do próprio código.
- **B distribuída como plugin** (escolhida, refinamento da B): o mesmo comando, entregue como plugin de Claude Code, Codex e Antigravity CLI a partir do próprio repositório. Elimina o clone manual e a mistura de pastas.
- **C. Markdown com `pandoc --reference-doc`**: perde capa e componentes e acrescenta dependência. Pode virar atalho depois.

Descartados: pacote de skill separado por plataforma (o mesmo repositório atende as três) e geração pela ArtCraft (alfa; sem CLI para slides). A ArtCraft entra como conversor opcional de documento para PDF e como app de edição recomendado.

## Desenho

### Distribuição

O próprio repositório é o plugin. A raiz do repositório é a raiz do plugin, porque o comando precisa dos geradores, dos ativos e das fontes.

| Agente | Instalação (uma vez) | Manifesto no repositório |
|---|---|---|
| Claude Code | `/plugin marketplace add lina-ufc/lina-design-system` e `/plugin install lina-design-system@lina-design-system` | `.claude-plugin/plugin.json` e `.claude-plugin/marketplace.json` |
| Codex | `codex plugin marketplace add lina-ufc/lina-design-system`, depois `/plugins` e instalar lina-design-system | `plugin.json` na raiz e `.agents/plugins/marketplace.json` |
| Antigravity CLI (sucessor do Gemini CLI no plano gratuito desde 2026-06-18) | `agy plugin install https://github.com/lina-ufc/lina-design-system` | `plugin.json` na raiz |
| Outros (Cursor e afins) | `git clone https://github.com/lina-ufc/lina-design-system` e abrir o agente na pasta | `AGENTS.md` |

Fontes dos formatos (consultadas em 2026-11-29): Claude Code, code.claude.com/docs/en/plugins (create-marketplace, host-marketplace); Codex, developers.openai.com/plugins/build/plugins; Antigravity, antigravity.google/docs/plugins?tab=cli. O plano confere cada formato com `claude plugin validate`, `agy plugin validate` e a instalação real.

Skill: `skills/lina-design-system/SKILL.md`, no formato comum às três plataformas (`name: lina-design-system`). O `SKILL.md` de hoje (raiz, nome `lina-design`) passa a ser esse arquivo. O site continua publicando a skill; o link muda para o caminho novo.

`AGENTS.md` na raiz: para agentes sem plugin. Curto: o que é o LInA, as regras que mais quebram (paleta, imagem sem distorção, ícones só Phosphor, grafia "LInA", nada de emoji), o roteiro com o comando e onde ler mais. Diz que o `CLAUDE.md` é da equipe e não se aplica a quem só usa o sistema.

Versão: um número semântico único (`plugin.json`), igual nos manifestos que o pedem. Tag `plugin-vX.Y.Z` a cada versão, como os templates. Mudança de versão é o que faz o Claude Code entregar a atualização.

### Comando `lina-design-system`

Arquivo `ferramentas/lina-design-system.mjs`. O agente o chama pelo caminho do plugin (a skill diz como achar: variável da plataforma quando existir, senão o caminho relativo ao `SKILL.md`). Os arquivos de saída vão para a pasta atual do aluno, ou para `--saida`.

| Subcomando | Faz |
|---|---|
| `ambiente` | confere Node, Python 3, LibreOffice e conversores; para cada falta, imprime o comando de instalação do sistema do aluno (Windows: `winget`; macOS: `brew`; Linux: `apt`) |
| `iniciar deck [nome]` | cria `<nome>.deck.js` na pasta atual, a partir de `exemplos/deck-minimo.js` |
| `iniciar documento [nome] --modelo relatorio\|artigo\|pop` | cria `<nome>.documento.js`, a partir de `exemplos/documento-<modelo>.js` |
| `layouts [--formato json]` | layouts do deck com espaços e faixa de itens, lidos do gerador |
| `componentes` | nomes de `comp.*` lidos do código e, para cada um, o fragmento em `capitulos/componentes/` com Regra / Não fazer / Como pedir |
| `deck <arquivo.deck.js> [--rodape TEXTO]` | gera `<nome>.pptx`, `<nome>-html/` e `<nome>.pdf` |
| `documento <arquivo.documento.js>` | gera `<nome>.docx` e `<nome>.pdf` |
| `conferir <arquivo>` | checagens e PNG das páginas para o agente olhar |
| `cores`, `textura …`, `imagem …` | repassam para as ferramentas que já existem, sem mudar flags |
| `versao` | versão instalada e, se houver, a mais nova |

Sem argumentos ou com `--help`: ajuda curta com o roteiro (ambiente, iniciar, editar, gerar, conferir). Erros em português, código 2, com a regra e a dica do subcomando que ajuda (por exemplo, layout inexistente sugere `layouts`).

`iniciar` recusa sobrescrever arquivo. Caminhos relativos dentro do arquivo do aluno (imagens) resolvem contra a pasta do arquivo.

### Deck

- Reusa o gancho `DECK=`. O comando roda, a partir da pasta do gerador: `npm ci` se faltar `node_modules` (uma linha de aviso; precisa de rede uma vez), `DECK=<abs> node build.js` com saída numa pasta temporária do sistema (variável nova, por exemplo `OUT`), `apply_theme.js`, `post.py` com `FOOT` e `LINA_FONTS=<plugin>/assets/fonts`, e o PDF pelo LibreOffice.
- O deck HTML sai como no pacote `LINA-Apresentacao-HTML.zip`: pasta `<nome>-html/` com o `.html`, `img/`, os `.js` e `fonts/`, que abre offline. Os mesmos arquivos que o `make.sh` copia hoje.
- Imagem distorcida faz o comando falhar: a checagem de `aspect.py` é portada para Node (com `sharp`, já instalado) e roda sempre no fim. `aspect.py` some e o `make.sh` passa a usar a versão Node (uma fonte só).
- `exemplos/deck-minimo.js`: capa, sumário, abertura de seção, dois slides de conteúdo (um com imagem, um com componente), encerramento. Comentado para o agente entender `s('<layout>', fill)`.
- O exemplo do template (`make.sh`) continua saindo igual.

### Documento

- Gancho novo no `word/build.js`: `DOC=<arquivo.js>`. O módulo exporta `{ modelo, meta, conteudo }`. `meta` traz os campos que a capa do modelo mostra hoje (título, autores, data, instituição; no POP, número e versão); o builder lista os campos exatos a partir de `relatorio`, `artigo` e `pop`. `conteudo` usa as peças que os três modelos já usam, extraídas sem mudar a saída: no mínimo título, parágrafo, lista, tabela, nota, figura com legenda e referências.
- `exemplos/documento-relatorio.js`, `documento-artigo.js`, `documento-pop.js`: curtos e comentados.
- PDF: `wordcraft-cli convert <in.docx> <out.pdf>` se existir, senão LibreOffice.

### Pré-requisitos do aluno

Node, Python 3 (só a biblioteca padrão, para `post.py`), LibreOffice (para o PDF) e Git (os agentes instalam plugins clonando o repositório). No Windows, uma linha resolve tudo:

```
winget install OpenJS.NodeJS.LTS Python.Python.3.13 TheDocumentFoundation.LibreOffice Git.Git
```

A página mostra a linha de cada sistema, e o subcomando `ambiente` diz o que falta. Sem LibreOffice, `deck` e `documento` falham com a instrução (o PDF é obrigatório). Portar `post.py` para Node e tirar o Python da lista fica para depois, se os alunos tropeçarem nisso.

### Windows

- Orquestração toda em Node (`node:child_process`, `node:path`), sem `sh` no caminho do comando. Os `make.sh` da equipe continuam.
- Python procurado como `python3`, `python`, `py -3`; vale o primeiro que for Python 3.
- LibreOffice procurado no PATH e nos locais padrão (Windows: `C:\Program Files\LibreOffice\program\soffice.exe`; macOS: `/Applications/LibreOffice.app/Contents/MacOS/soffice`).
- Render de páginas no `conferir`: `pdftoppm` se existir; senão `wordcraft-cli render` (documento); senão avisa e pula.
- Job `windows-latest` no GitHub Actions: instala o plugin a partir do repositório (Claude Code ou clone simples), roda `iniciar` + `deck` + `documento` numa pasta vazia e falha se faltar alguma das saídas.

### Atualizações

As plataformas não avisam de forma confiável:

- Claude Code: auto-update de marketplace de terceiros vem desligado; o aluno liga em `/plugin`, Marketplaces, lina-design-system. Sem isso, atualiza com `/plugin marketplace update lina-design-system`. Só entrega se a versão mudar.
- Codex e Antigravity CLI: a documentação não descreve aviso nem auto-update para plugin instalado do GitHub. Atualiza reinstalando.

Por isso o próprio comando avisa. Uma vez por dia, no máximo, `lina-design-system` lê a versão publicada (`plugin.json` da branch `main` por HTTPS, sem dados do usuário) e, se for mais nova que a instalada, imprime só o aviso de como atualizar (decisão do usuário, 2026-11-29): a versão nova e o comando de atualização pronto para rodar. O comando é o do agente detectado pelo ambiente (por exemplo, `CLAUDE_PLUGIN_ROOT` indica Claude Code); sem detecção, lista os três. Exemplo: `lina-design-system 1.2.0 disponível. Para atualizar no Claude Code: /plugin marketplace update lina-design-system`. O agente vê a linha e conta ao aluno. Sem rede, silêncio.

`CHANGELOG.md` do plugin na raiz, no mesmo formato dos templates.

### Página do site

A seção 12.2 "Para agentes" (`capitulos/recursos/2-para-agentes.html`) é reescrita como o único lugar das instruções, nesta ordem:

1. **O que é**: duas frases. Quem faz à mão usa os downloads de 12.1.
2. **Antes de instalar**: a linha de pré-requisitos de cada sistema (Windows primeiro).
3. **Instalar**: um bloco por agente (Claude Code, Codex, Antigravity CLI, outros), com o comando pronto para copiar.
4. **Usar**: abrir o agente na pasta do trabalho e pedir. Três exemplos de pedido (apresentação, relatório, POP). O que sai (`.pptx`, pasta HTML, PDF; `.docx`, PDF) e onde.
5. **Atualizar**: o aviso do comando e o comando de cada agente; no Claude Code, como ligar o auto-update.
6. **Para o agente**: arquivos de referência (`AGENTS.md`, skill, `llms.txt`, tokens), como hoje.

A lista de subcomandos sai da 12.2 e vai para a 12.3 "Ferramentas", que passa a ser a referência do comando lina-design-system (resumo de cada subcomando; o detalhe fica em `--help`). Os exemplos atuais de `textura` e `imagem` passam a usar o comando novo.

`SKILL.md`, `AGENTS.md`, `README.md` e `llms.txt` apontam para a página em vez de repetir instruções de instalação.

## Verificação (critério de pronto)

- `claude plugin validate .` e `agy plugin validate .` passam.
- Instalação real em Claude Code, Codex e Antigravity CLI a partir do GitHub; em cada um, a skill aparece e o agente roda `lina-design-system --help`.
- Job `windows-latest` verde.
- Numa pasta vazia: `iniciar deck`, `deck`; saem `.pptx` (abre no DeckCraft e no PowerPoint, com rodapé e fontes), pasta HTML (abre offline no navegador) e PDF.
- `iniciar documento --modelo relatorio`, `documento`; saem `.docx` (abre no WordCraft e no Word, com capa e estilos) e PDF.
- `make.sh` dos dois templates gera os mesmos exemplos de antes: XML das partes do `.pptx` e `.docx` idêntico depois de normalizar datas em `docProps/core.xml`.
- `layouts --formato json` lista as famílias que `templates/apresentacao/README.md` documenta.
- Aviso de atualização aparece quando a versão local é menor que a publicada, e não aparece sem rede.
- Teste com agente de fora: dado só "faça uma apresentação de 8 slides sobre X com a marca do LInA", o agente entrega as três saídas sem editar arquivos do plugin.
- `python3 sistema.py` sem link quebrado; seções 12.2 e 12.3 renderizadas e conferidas no navegador e no celular.

## Deixado ao builder

- Como expor o catálogo de layouts sem rodar o build inteiro (a regra é não escrever a lista à mão).
- Nome da variável de saída temporária do `build.js`.
- Como a skill descobre o caminho do plugin em cada plataforma.
- Se um `plugin.json` na raiz serve a Codex e Antigravity ao mesmo tempo ou se cada um precisa do próprio (`.codex-plugin/`, `.antigravity-plugin/`).
- Formato da ajuda e das mensagens, no estilo de `ferramentas/_carregar.mjs`.
- Quais peças do `word/build.js` viram API do `DOC=`, além do mínimo listado.
