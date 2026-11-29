---
name: lina-design-system
description: Use esta habilidade para gerar peças e interfaces do LInA (Laboratório de Modelagem da Informação: Arte · Arquitetura · Ambiente, IAUD/UFC). Índice do sistema: princípios, logotipo, cores e tokens, grid e espaço, padrões e imagens pontilhadas, animação, tipografia, voz e texto, ícones, componentes (declaração, tabela, nota, cartão…), templates de apresentação e documento A4, recursos para baixar e as ferramentas de linha de comando que os geram, e o comando lina-design-system que gera apresentações (.pptx, HTML, PDF) e documentos (.docx, PDF) na pasta do aluno. Use this skill to generate well-branded assets for LInA.
user-invocable: true
---

Este arquivo é um índice: diz onde está cada regra, não a repete. Os valores moram nos arquivos citados. Caminhos são relativos à raiz do plugin. Visão geral e fluxo de trabalho: `README.md`. Textos públicos em português do Brasil; código e identificadores em inglês. Nenhum emoji. Páginas do site (`<X>.html`) não vêm no plugin: estão em https://lina-ufc.github.io/lina-design-system/<X>.html e o texto-fonte de cada uma está em `capitulos/<X>`.

## Comando lina-design-system

Rode: `node "${CLAUDE_PLUGIN_ROOT}/ferramentas/lina-design-system.mjs" <subcomando>`. Se `${CLAUDE_PLUGIN_ROOT}` aparecer literal (Codex, Antigravity, clone), a raiz do plugin é a pasta dois níveis acima deste arquivo.

- Roteiro: `ambiente`, `iniciar deck|documento`, editar o arquivo do aluno, `deck` ou `documento`, `conferir` e olhar as PNG. As saídas ficam na pasta atual do aluno. Nunca edite arquivos do plugin.
- Gere só pelos subcomandos `deck` e `documento`; não copie o gerador nem monte o arquivo à mão. Só a primeira execução de `deck` ou `documento` escreve no plugin (`node_modules/`, precisa de rede); depois só gravam na pasta do aluno e em temporários. O PDF usa o LibreOffice; em sandbox, peça ao aluno aprovação para rodar esses dois subcomandos fora dela, toda vez.
- `--help` de cada subcomando é a referência. `layouts`, `componentes` e `cores` dão as listas.
- Se o comando imprimir no stderr aviso de versão nova, conte ao aluno.
- Instalação e atualização do plugin: https://lina-ufc.github.io/lina-design-system/recursos.html#s-para-agentes

## Princípios, grid e recursos

`capitulos/principios` (conceito, princípios e acessibilidade, em proposta), `capitulos/grid-e-espaco` (célula, margens, espaçamento, em proposta), `capitulos/voz-e-texto` (tom, tratamento, números e datas, nomes e siglas, em proposta) e `capitulos/recursos` (downloads, arquivos para agentes e linha de comando).

## Fonte da verdade

- Paleta (12 cores, famílias, pares a evitar): `assets/lina-palette.js`. Única fonte dos valores de cor.
- Tokens: `tokens/*.css` (cores semânticas em `tokens/colors.css`; tipografia, espaço, raio, elevação, movimento, fontes). `tokens/lina.tokens.json` é o espelho das cores em formato DTCG, gerado por `node ferramentas/tokens.mjs`; não editar à mão.
- Catálogo do sistema: `sistema.json` (capítulos agrupados em quatro partes, e entradas). Site gerado por `python3 sistema.py`: uma página por capítulo (`<id>.html`; a porta de entrada é a página inicial) e o índice para agentes `llms.txt`, publicados em https://lina-ufc.github.io/lina-design-system/ (índice: https://lina-ufc.github.io/lina-design-system/llms.txt). O que está publicado vale, mesmo que seja revisado depois.
- Elemento novo: crie o arquivo, acrescente a entrada em `sistema.json` e gere o site de novo.

## Logotipo e geometria

Toda forma do LInA é uma união de células com cantos de ¼ de célula; `assets/lina-geometry.js` é o traçador que executa a regra. Use-o em vez de desenhar formas à mão. Regra e construção: `capitulos/logotipo`. Arquivos prontos (horizontal, vertical, símbolo, vazados, selo, assinaturas PT/EN): `assets/logos/sand/`, tabela no `README.md` §1. Logos institucionais: `assets/logos-institutions/`. Pacotes para baixar: `downloads/` (`marca.sh`, `institucionais.sh`).

## Cores e combinações

`capitulos/cores`: paleta, estudo de contraste, pares a usar e a evitar (leia `capitulos/cores/6-contrastes-a-evitar.html`), auxiliares. Resumo em `README.md` §2. Antes de combinar cores em peça nova, rode `lina-design-system cores`.

## Padrões, imagens e animação

`capitulos/padroes`: regra do pontilhado, mono, duo e trio. Motores: `assets/lina-texture.js` e `assets/lina-image.js`. Filtro: `capitulos/imagem`. Animação (em `capitulos/padroes`): `assets/lina-dither-field.js`. Comandos na seção "Gerar padrões e imagens", abaixo.

## Tipografia

`capitulos/tipografia` e `tokens/typography.css`. Fontes em `assets/fonts/` (Outfit e JetBrains Mono, ambas OFL). `tokens/fonts.css` declara a Outfit; na web a JetBrains Mono vem do Google Fonts (`README.md` §5). Símbolos matemáticos usam STIX Two Math (`assets/fonts/STIXTwoMath.otf`; motivo em `memoria/simbolos-matematicos.md`). A Outfit substituiu a Neometric: `memoria/fonte-outfit.md`.

## Ícones

Só Phosphor, seis pesos, em `assets/icons/phosphor/<peso>/`. Regras de peso, tamanho e duotone: `assets/icons/README.md` e `capitulos/icones`.

## Componentes

Fragmentos em `capitulos/componentes`, um por componente (declaração, tabela, legenda e fonte, número em destaque, passos, nota, cabeçalho e rodapé, cartão, tile de ícone). Cada um segue o molde Regra / Não fazer / Como pedir: leia o fragmento do componente antes de usá-lo.

## Templates

`capitulos/templates`.
- Apresentação: `templates/apresentacao/README.md` (layouts, regras, como gerar). Versões em `templates/apresentacao/CHANGELOG.md`.
- Documento A4 (relatório, artigo, POP; Word, LaTeX e HTML): versões em `templates/documento-a4/CHANGELOG.md`.
- O aluno gera com `deck` e `documento`; `make.sh` e as tags de versão são da equipe.

## Gerar padrões e imagens

Texturas e imagens pontilhadas saem como SVG pelo comando `lina-design-system` (seção acima), só com as cores do sistema. Antes de gerar, rode `lina-design-system cores` para ver as combinações válidas. A primeira cor é o fundo. Duas cores da mesma família formam mono; de famílias diferentes, duo (contraste mínimo 3, fora dos pares a evitar); três cores, trio (as duas primeiras formam um duo válido e a terceira não repete o fundo). Na imagem, as cores vão em `--tones` e cada par que se toca segue a mesma regra. Combinação inválida sai com código 2 e a regra em português.

```sh
# textura 4:5 em trio (modos: dither, scatter, field)
node "${CLAUDE_PLUGIN_ROOT}/ferramentas/lina-design-system.mjs" textura --mode scatter --seed 3 --width 1080 --height 1350 --cells 36 --colors ferro,areia,creme --out textura.svg
# foto pontilhada (modos: dither, scatter, field; tones = escuros,médios,claros)
node "${CLAUDE_PLUGIN_ROOT}/ferramentas/lina-design-system.mjs" imagem foto.jpg --mode dither --tones ferro,ferro,creme --width 1080 --out imagem.svg
```

Flags da textura: `--mode --seed --width --height --cells --colors --blank --steps --quarter --clump --grain --stretch --accent --pinholes --edges`. Da imagem: `--mode --tones --width --detail --brightness --contrast --midtones --cutoff --smooth --invert`; `--tones` leva três itens (escuros, médios, claros), cada um cor ou `none` (transparente); claros é o fundo; só escuros e médios podem repetir a cor; `--colors` antigo vira aviso e é convertido. A mesma entrada gera sempre o mesmo SVG. Em HTML, carregue `assets/lina-geometry.js`, depois `assets/lina-palette.js` e `assets/lina-texture.js` ou `assets/lina-image.js`, e chame `LinaTexture.render(params)` ou `LinaImage.render(imageData, params)`, com `imageData = {width, height, data}` (RGBA). Parâmetros numéricos de ajuste são frações de 0 a 1; a altura da imagem segue a proporção da foto.
