# Documento A4 LInA · histórico de versões

A versão mais recente é o primeiro título `## x.y.z`. Para publicar uma versão nova: escreva a entrada aqui,
faça o commit e crie a tag `documentos-vx.y.z` (o GitHub Actions gera os arquivos e a release).

- **Maior** (2.0.0): estilo ou comando removido ou renomeado. Quem já usa os modelos precisa ajustar documentos existentes.
- **Menor** (1.1.0): modelo, estilo ou comando novo, ajuste visual que não quebra documentos existentes.
- **Correção** (1.0.1): erro em texto, medida ou arquivo.

## 1.2.2 · 2026-12-17

- Word, POP: Atenção e Cartão não partem entre páginas, e título de seção ou subseção logo antes de uma dessas caixas sai junto com ela; antes o título podia ficar sozinho no pé da página.

## 1.2.1 · 2026-12-17

- Word: o Histórico de revisões do POP sai inteiro, com o título, na mesma página; antes podia partir entre o pé de uma página e o topo da seguinte.

## 1.2.0 · 2026-12-17

- Faixa pontilhada do POP em tom sobre tom: damasco sobre nata (Word, LaTeX e HTML).
- Word: Atenção e Cartão com cantos arredondados de 11 px, como no LaTeX e no HTML. O estilo `LINA Atenção` passa a ter margem vertical zero; o respiro e os cantos vêm das linhas de canto (estilo `LINA Canto`).

## 1.1.0 · 2026-12-17

Peças novas no gerador de documentos (`lina-design-system documento`), modelo POP:

- Faixa com o padrão pontilhado (ferro sobre nata) no topo da primeira página.
- `meta.subtitulo`: uma linha sob o título.
- Passo com figura: em `p.passos`, o item `{ texto, figura, legenda, largura }` põe a figura logo abaixo do texto do passo, na coluna do passo.
- `p.cartao(titulo, itens | texto)`: caixa nata com título, para o que é preciso ter antes de começar.
- Seção `"n · Nome"` sai com o número em mono ferro, com dois dígitos.
- Texto entre crases sai em mono em parágrafo, lista, nota, tabela, legenda, passo, cartão e atenção.
- Documentos relacionados: só o código do documento (`POP-03`) sai em mono; título sem código sai todo em texto.
- Passo com figura pode quebrar entre o texto e a figura: o título da subseção não fica mais sozinho no pé da página.
- Modelo POP do Word (`LINA-POP.dotx`) e do LaTeX (`lina.cls`, opção `pop`) com as mesmas peças: faixa, subtítulo, cartão (`\begin{cartao}{Título}`) e figura sob o passo (estilo `LINA Figura no Passo`).
- `DocumentoA4-POP.dc.html` mostra a faixa pontilhada (`pop-faixa.svg`), o subtítulo, o cartão, a seção numerada e a figura sob o passo.

## 1.0.2 · 2026-11-28

- Nome do laboratório escrito "LInA" nos textos de exemplo, no rodapé padrão do LaTeX, no texto alternativo do logo e nas propriedades do Word. Os nomes de estilo do Word (`LINA Corpo` etc.) não mudam.

## 1.0.1 · 2026-11-23

- LaTeX: o `LEIA-ME.txt` do zip usa os nomes atuais dos menus do Overleaf (New project › Existing project, Settings › Compiler) e manda marcar o `.tex` como documento principal.

## 1.0.0 · 2026-11-22

Primeira versão publicada.

- Três modelos A4: Relatório, Artigo e POP.
- Word: modelo `.dotx` e exemplo `.docx` de cada um, com estilos `LINA *`.
- LaTeX: `lina.cls` com as opções `relatorio`, `artigo` e `pop`, pronto para subir no Overleaf (XeLaTeX).
- PDFs de exemplo gerados pelo LaTeX.
- Fontes Outfit e JetBrains Mono (OFL) inclusas no pacote LaTeX.
