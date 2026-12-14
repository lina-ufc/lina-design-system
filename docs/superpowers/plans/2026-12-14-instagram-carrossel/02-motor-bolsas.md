# 02 — Motor do gerador e categoria Bolsas

> **Para agentes:** sub-skill obrigatória: superpowers:subagent-driven-development (recomendada) ou superpowers:executing-plans, tarefa por tarefa. Passos em caixas (`- [ ]`).

**Objetivo:** `lina-design-system iniciar post --categoria bolsas`, `post <arquivo>` e `conferir <arquivo.post.js>` geram o post de Bolsas (seis lâminas 1080 × 1350, PNG e SVG) a partir do formulário, sem navegador.

**Arquitetura:** Node puro. A Outfit é lida direto do TTF (`cmap` e `hmtx`) para medir texto; cada lâmina vira um SVG com texto vivo (`<text>`), montado em coordenadas de célula; o `sharp` já instalado converte SVG em PNG, com a Outfit entregue ao librsvg por um `fonts.conf` temporário (`FONTCONFIG_FILE`). Foto da capa e padrão de linhas saem de `lina-image.js` e `lina-texture.js`, carregados como hoje em `ferramentas/_carregar.mjs`. O layout copia o rascunho aprovado; ele é a referência visual, não código a portar linha por linha.

**Tecnologia:** Node ≥ 20 (`node:test`), `sharp` de `templates/apresentacao/potx/node_modules`, motores de `assets/`.

**Spec:** [`../../specs/2026-12-14-instagram-carrossel-design.md`](../../specs/2026-12-14-instagram-carrossel-design.md), seções "Categoria Bolsas", "Gerador" e "Decisões após revisão".

**Referência visual:** `records/02-referencia-variacoes-bolsa.html` (cópia do rascunho; funções `capaE`, `sobreL`, `vagasN`, `cronoN`, `INSC.I1`, `rodape`, `iconeCelula`, `padrao`, `pontilhada4`, `quadro`, `fmtData`, `montar`). Imagens: `../../specs/img/2026-12-14-instagram-post-bolsa.jpg` (Distrito) e `../../specs/img/2026-12-14-instagram-post-bolsa-fortaleza.jpg` (Fortaleza). Só o modo de rótulo D e a inscrição I1 valem.

## Restrições globais

- Lâmina 1080 × 1350. Célula 40 px. Margem 80 px. Tag em (80, 80). Campo em (80, 200), 23 × 23 células (920 × 920). Rodapé: base em y = 1270, altura 72.
- Cores de Bolsas (`LinaPalette.COLORS`): fundo `turquesa-fundo`, texto `creme`, destaque `damasco`, tinta `turquesa-tinta`. Tons da capa: fundo e o fundo escurecido 22 %, 44 % e 66 %; `linha` = escurecido 22 %.
- Outfit em 300 e 800 apenas; sem itálico. Tag `#BOLSAS`: 30 px, 800, espaçamento 0,08 em, fio de 4 px 20 px abaixo.
- Rótulos internos: frase, 300, 35 px, ícone Phosphor antes (`assets/icons/phosphor/regular/`), 1,2 em de lado e 0,4 em de folga. Cronograma sem ícone.
- Escalas (px): título da capa 152, 116, 88, 70; Sobre 50, 44, 40, 35; endereço 56, 48, 40, 35. Abaixo do menor passo: erro, nunca corpo menor.
- Mensagens em português. Falta de campo: `falta o campo "<campo>"`. Não coube: `lâmina <Nome>: "<campo>" não cabe nem em <px> px`.
- Datas: entrada `AAAA-MM-DD`; saída "11 dez", "11 a 17 dez", "28 nov a 03 dez"; ano em 300 a 0,55 em só se diferente do ano da primeira data.
- Nenhuma dependência nova.

## Pontos de revisão

1. Acentos e cedilha ("Eclética", "inscrição") medidos e desenhados: glifo faltando no `cmap` é erro, não largura zero.
2. `&`, `<` e `>` no texto ("P&D") escapados no SVG; PNG sai sem erro do librsvg.
3. Caminho da foto relativo ao arquivo do post, não à pasta atual.
4. Intervalo de datas que vira o ano ("28 dez a 03 jan" com ano 2027 na segunda).
5. Nome de orientador maior que 920 px em 50 px: erro nomeando `orientacao`.

Cada um tem teste na tarefa dona.

---

### Tarefa 1: Medida de texto e PNG com Outfit

**Arquivos:**
- Criar: `ferramentas/_post-texto.mjs`
- Criar: `ferramentas/test/post.test.mjs`

**Interfaces:**
- Produz: `medir(txt: string, px: number, peso: 300|800, espaco = 0): number` (largura em px; `espaco` em em); `quebrar(txt, px, peso, largura): string[]` (quebra em espaço; palavra maior que a largura fica sozinha na linha); `caber({ txt, passos: number[], peso, largura, altura, entrelinha, umaLinha = false }): { px, linhas } | null`; `linhaBase(topo, px, entrelinha, peso): number`; `texto({ x, y, linhas, px, peso, cor, entrelinha, espaco = 0, ancora = 'start' }): string` (`<text>` com um `<tspan>` por linha; `y` é o topo da caixa); `esc(s): string`; `svgParaPng(svg: string): Promise<Buffer>`.

- [ ] **Passo 1: testes que falham**

```js
test('medir: acento e cedilha têm largura', () => {
  assert.ok(medir('ç', 50, 300) > 0);
  assert.ok(medir('Eclética', 70, 800) > medir('Ecletica', 70, 800) * 0.99);
});
test('medir: glifo ausente é erro', () => assert.throws(() => medir('漢', 30, 300), /caractere "漢" não existe na Outfit/));
test('caber: desce a escala e devolve null abaixo do menor', () => {
  const r = caber({ txt: 'Distrito de Inovação em Saúde da UFC', passos: [152, 116, 88, 70], peso: 800, largura: 920, altura: 520, entrelinha: 1 });
  assert.ok([116, 88].includes(r.px));
  assert.equal(caber({ txt: 'x'.repeat(400), passos: [70], peso: 800, largura: 920, altura: 70, entrelinha: 1 }), null);
});
test('esc: & < > viram entidades', () => assert.equal(esc('P&D <1>'), 'P&amp;D &lt;1&gt;'));
test('svgParaPng: desenha Outfit, não a fonte padrão', async () => {
  // A largura da tinta de "WWWW" em 800 com Outfit difere da fonte padrão: compara com medir() a 5 %.
});
```

O último teste: renderizar `<text font-family="Outfit" font-weight="800" font-size="100">WWWW</text>` em fundo transparente, achar a largura dos pixels com alfa > 0 (`sharp(...).raw()`), e exigir `|tinta − medir('WWWW', 100, 800)| / medir(...) < 0.05`.

- [ ] **Passo 2:** `node --test ferramentas/test/post.test.mjs` falha (módulo inexistente).

- [ ] **Passo 3: implementar.** Ler `assets/fonts/Outfit-Light.ttf` (300) e `Outfit-ExtraBold.ttf` (800) uma vez: `head.unitsPerEm`, `hhea.ascender/descender/numberOfHMetrics`, `hmtx`, `cmap` formato 4 (plataforma 3, codificação 1). Sem kerning (a Outfit só tem GPOS; a medida fica um pouco maior que o desenho, o que é seguro). `linhaBase` segue o CSS: `topo + px * (entrelinha − (asc − desc) / upm) / 2 + px * asc / upm`. `svgParaPng` grava uma vez `fonts.conf` em `os.tmpdir()` com `<dir>` em `assets/fonts` e `<cachedir>` ao lado, põe `process.env.FONTCONFIG_FILE` antes do primeiro `sharp()`, e usa `sharp` de `_carregar.mjs`.

- [ ] **Passo 4:** os testes passam.

- [ ] **Passo 5:** commit `feat(instagram): medida de texto e PNG com Outfit`.

### Tarefa 2: Formulário de Bolsas

**Arquivos:**
- Criar: `ferramentas/_post-bolsas.mjs` (só a parte de dados nesta tarefa)
- Criar: `exemplos/post-bolsas.js` (formulário real do Distrito: `FORM.real` do rascunho, com `categoria: 'bolsas'`, `legenda` e `foto: 'img/bolsas-capa.jpg'`; comentário de uma linha por campo, como `deck-minimo.js`). Nos testes, `EXEMPLO` é esse objeto.
- Testar: `ferramentas/test/post.test.mjs`

**Interfaces:**
- Produz: `validar(f): string[]` (todas as mensagens, vazio se ok); `fmtData([rotulo, ini, fim?, hora?], ano0): { txt, ano }`; `dividirTitulo(projeto): { titulo, sub }`.

- [ ] **Passo 1: testes que falham**

```js
const ok = () => structuredClone(EXEMPLO); // formulário completo do Distrito, como em exemplos/post-bolsas.js
test('validar: completo passa', () => assert.deepEqual(validar(ok()), []));
test('validar: falta campo', () => { const f = ok(); delete f.sobre; delete f.edital;
  assert.deepEqual(validar(f), ['falta o campo "sobre"', 'falta o campo "edital"']); });
test('validar: areas e inscricao.url', () => { const f = ok(); delete f.niveis[0].areas; f.inscricao = { como: 'x' };
  assert.ok(validar(f).includes('falta "areas" no nível "Mestrado"'));
  assert.ok(validar(f).includes('falta o campo "inscricao.url"')); });
test('validar: limites', () => { const f = ok(); f.orientacao = ['a', 'b', 'c', 'd', 'e'];
  assert.ok(validar(f).includes('"orientacao" aceita de 1 a 4 nomes, veio 5')); });
test('validar: data inválida', () => { const f = ok(); f.datas[0][1] = '2026-13-01';
  assert.ok(validar(f).includes('data "2026-13-01" em "datas" não é AAAA-MM-DD válida')); });
test('fmtData', () => {
  assert.deepEqual(fmtData(['', '2026-12-11', '2026-12-17'], 2026), { txt: '11 a 17 dez', ano: '' });
  assert.deepEqual(fmtData(['', '2026-11-28', '2026-12-03'], 2026), { txt: '28 nov a 03 dez', ano: '' });
  assert.deepEqual(fmtData(['', '2027-01-01'], 2026), { txt: '01 jan', ano: '2027' });
  assert.deepEqual(fmtData(['', '2026-12-28', '2027-01-03'], 2026), { txt: '28 dez a 03 jan', ano: '2027' });
});
test('dividirTitulo', () => {
  assert.deepEqual(dividirTitulo('Fortaleza Eclética: traduções digitais'), { titulo: 'Fortaleza Eclética', sub: 'Traduções digitais' });
  assert.deepEqual(dividirTitulo('LEDed'), { titulo: 'LEDed', sub: '' });
});
```

- [ ] **Passo 2:** falham.
- [ ] **Passo 3: implementar.** Obrigatórios, nesta ordem de mensagem: `chamada, projeto, foto, orientacao, sobre, carga, duracao, niveis, datas, documentos, inscricao, edital`; depois `inscricao.url` e `areas` por nível. Limites: `orientacao` 1 a 4, `niveis` 1 a 3, `datas` 1 a 8 (mais que 8 não cabe numa linha de 2 células). `ano` de `fmtData` é o da última data do intervalo quando difere de `ano0`.
- [ ] **Passo 4:** passam.
- [ ] **Passo 5:** commit `feat(instagram): formulário de Bolsas`.

### Tarefa 3: Peças comuns e lâmina Fim

**Arquivos:**
- Criar: `ferramentas/_post-pecas.mjs`
- Testar: `ferramentas/test/post.test.mjs`

**Interfaces:**
- Consome: `texto`, `medir`, `esc` (tarefa 1).
- Produz: `CORES` (`{ fundo, texto, dest, tinta, linha, tons: [4] }`); `celula(x, y): [px, py]` (origem no campo); `lamina({ corpo, camada = '', semente, ultima = false, tag = '#BOLSAS' }): string` (SVG 1080 × 1350 completo: fundo, `camada` ou padrão de linhas, tag, corpo, rodapé); `rotulo({ x, y, txt, icone, cor }): { svg, altura }`; `icone(nome, x, y, lado, cor): string` (Phosphor embutido); `fio(x, y, w, cor)`; `bloco({ x, y, w, h, fundo?, contorno? })` (canto 10 px, contorno 4 px); `fim(semente): string`.

- [ ] **Passo 1: testes que falham**

```js
test('lamina: tamanho, tag e rodapé', () => {
  const s = lamina({ corpo: '', semente: 7 });
  assert.match(s, /viewBox="0 0 1080 1350"/);
  assert.match(s, />#BOLSAS</);
  assert.equal(s, lamina({ corpo: '', semente: 7 })); // mesma semente, mesmo desenho
  assert.notEqual(s, lamina({ corpo: '', semente: 8 }));
});
test('fim: quatro ícones e logo completo, sem seta', () => { const s = fim(1);
  assert.equal((s.match(/data-icone=/g) || []).length, 4); assert.doesNotMatch(s, /data-seta/); });
test('pares de cor de Bolsas são permitidos e AA', () => {
  for (const [a, b] of [['creme', 'turquesa-fundo'], ['damasco', 'turquesa-fundo'], ['turquesa-tinta', 'damasco']])
    assert.ok(LinaPalette.check([b, a]).ok && LinaPalette.contrast(a, b) >= 4.5, `${a} sobre ${b}`);
});
test('PNG da lâmina vazia sai em 1080 × 1350', async () => {
  const m = await sharp()(await svgParaPng(lamina({ corpo: '', semente: 1 }))).metadata();
  assert.deepEqual([m.width, m.height], [1080, 1350]);
});
```

- [ ] **Passo 2:** falham.
- [ ] **Passo 3: implementar.** Padrão: `LinaTexture.generate({ mode: 'dither', seed, cols: 108, rows: 135, scale: 5, blank: 0.62, accent: 0, grain: 3 }).base` em traço `linha` de 1,5. Rodapé das lâminas 1 a 5: `logos/sand/lina-marca-creme.svg` a 72 px de altura, fio vertical de 2 px, `iaud-simbolo-branco.svg`, `ufc-brasao4-vertical-branco.png`, `ppgaud-vertical-branco.svg` a 60 px, intervalo 28, seta de células (`SETA`, `u = 6`, `LinaGeometry.outlinePath`) encostada à direita. Fim: `lina-horizontal-creme.svg` a 64 px e as versões horizontais (`iaud-horizontal-branco.svg`, `ufc-brasao3-horizontal-branco.png`, `ppgaud-horizontal-cinza.svg`) a 60 px, sem seta; ícones de `BITS` (`iconeCelula`, `u = 8`, 150 px), grade 2 × 2, intervalos 110 (vertical) e 130 (horizontal), centrados em x 80–1000, y 80–1134. Logos como `<image href="data:...">` em base64 com filtro que pinta o alfa na cor do texto (`feFlood` + `feComposite operator="in" in2="SourceAlpha"`). Ícone Phosphor: o `<path>` do arquivo dentro de `<svg x y width height viewBox="0 0 256 256" fill=cor>` com `data-icone`.
- [ ] **Passo 4:** passam.
- [ ] **Passo 5:** commit `feat(instagram): peças comuns e lâmina final`.

### Tarefa 4: Capa

**Arquivos:**
- Modificar: `ferramentas/_post-pecas.mjs` (adicionar `pontilhada4`)
- Modificar: `ferramentas/_post-bolsas.mjs` (adicionar `capa`)
- Testar: `ferramentas/test/post.test.mjs`

**Interfaces:**
- Produz: `pontilhada4(caminho, { foco = 0.5, realce = 0 }): Promise<string>` (SVG 1080 × 1350: fundo e três camadas); `capa(f): Promise<string>` (lança `Error` com a mensagem da restrição global).

- [ ] **Passo 1: testes que falham.** Foto de teste criada no teste com `sharp` (gradiente 1600 × 1000 em PNG num `mkdtemp`), sem foto no git.

```js
test('capa: título desce a escala; orientação em linhas de 50 px', async () => {
  const s = await capa({ ...EXEMPLO, foto: FOTO });
  assert.match(s, /font-size="(116|88)"[^>]*>[^<]*<tspan[^>]*>Distrito/);
  assert.equal((s.match(/font-size="50"/g) || []).length, 2); // dois orientadores
});
test('capa: subtítulo em 300 depois dos dois-pontos', async () => {
  const s = await capa({ ...EXEMPLO, foto: FOTO, projeto: 'Fortaleza Eclética: traduções digitais' });
  assert.match(s, /font-weight="300"[^>]*>(<tspan[^>]*>)?Traduções digitais/);
});
test('capa: título que não cabe em 70 é erro', async () => {
  await assert.rejects(capa({ ...EXEMPLO, foto: FOTO, projeto: 'Palavra '.repeat(60) }), /lâmina Capa: "projeto" não cabe nem em 70 px/);
});
test('capa: nome de orientador largo demais', async () => {
  await assert.rejects(capa({ ...EXEMPLO, foto: FOTO, orientacao: ['W'.repeat(40)] }), /lâmina Capa: "orientacao" não cabe nem em 50 px/);
});
test('capa: foto ausente', async () => {
  await assert.rejects(capa({ ...EXEMPLO, foto: '/nao/existe.jpg' }), /foto não encontrada: \/nao\/existe.jpg/);
});
```

- [ ] **Passo 2:** falham.
- [ ] **Passo 3: implementar.** `pontilhada4` segue `quadro` e `pontilhada4` do rascunho: cobrir 1080 × 1350 com deslocamento horizontal `foco`, `realce` estica entre os percentis 2 e 98 com gama `1 + realce * 1,5`, depois `LinaImage.process` três vezes (`mode: 'dither', detail: 230, contrast: 0.2, midtones: 0.35`, brilho −0,3, 0,05 e 0,4) nos tons 1, 2 e 3. Capa segue `capaE(…, 'alto')` do rascunho: `hN = 1.5 + n * 1.5`, `yN = 23 − hN`; caixa do título com altura `yN − 1.5` células, contendo a chamada (rótulo em damasco, 35 px, sem ícone, 24 px abaixo), o título (`caber`, entrelinha 1) e o subtítulo (50 px, 300, entrelinha 1,2, 20 px abaixo); fio em `yN − 0.5`; orientação em `yN + 0.25`: rótulo "Orientação" com ícone `users` e um nome por linha, 50 px, 800, `umaLinha: true`.
- [ ] **Passo 4:** passam.
- [ ] **Passo 5:** commit `feat(instagram): capa de Bolsas`.

### Tarefa 5: Sobre, Vagas, Cronograma e Inscrição

**Arquivos:**
- Modificar: `ferramentas/_post-bolsas.mjs`
- Testar: `ferramentas/test/post.test.mjs`

**Interfaces:**
- Produz: `sobre(f, semente)`, `vagas(f, semente)`, `cronograma(f, semente)`, `inscricao(f, semente)`: cada um devolve o SVG da lâmina (via `lamina`) ou lança `Error`.

- [ ] **Passo 1: testes que falham**

```js
test('vagas: "por mês" só em reais', () => {
  const f = { ...EXEMPLO, niveis: [{ nivel: 'Graduação', vagas: '2 vagas', valor: 'sem bolsa', areas: 'Design' }] };
  assert.doesNotMatch(vagas(f, 1), /por mês/);
  assert.match(vagas(EXEMPLO, 1), /por mês/);
});
test('cronograma: um só corpo; 56 com 7 datas', () => {
  const tam = (s) => new Set([...s.matchAll(/data-data[^>]*font-size="(\d+)"/g)].map((m) => m[1]));
  assert.deepEqual([...tam(cronograma(EXEMPLO, 1))], ['64']);
  const f = { ...EXEMPLO, datas: [...EXEMPLO.datas, ['Assinatura', '2027-01-05']] };
  assert.deepEqual([...tam(cronograma(f, 1))], ['56']);
});
test('inscrição: passos 01 a 03 sem contato, 04 com contato; sem prazo', () => {
  const sem = inscricao({ ...EXEMPLO, contato: undefined }, 1), com = inscricao({ ...EXEMPLO, contato: 'lina@ufc.br' }, 1);
  assert.match(sem, />03</); assert.doesNotMatch(sem, />04</); assert.match(com, />04</);
  assert.doesNotMatch(sem, /11 a 17 dez/);
  assert.equal((sem.match(/também no link da bio/g) || []).length, 2);
});
test('inscrição: endereço longo demais é erro', () => {
  assert.throws(() => inscricao({ ...EXEMPLO, edital: 'x'.repeat(120) }, 1), /lâmina Inscrição: "edital" não cabe nem em 35 px/);
});
test('sobre: texto longo desce até 35 e depois é erro', () => {
  assert.throws(() => sobre({ ...EXEMPLO, sobre: 'palavra '.repeat(400) }, 1), /lâmina Sobre: "sobre" não cabe nem em 35 px/);
});
```

- [ ] **Passo 2:** falham.
- [ ] **Passo 3: implementar** seguindo o rascunho, em células do campo:
  - Sobre (`sobreL`): caixa 23 × 18 com rótulo "Sobre a bolsa" (`info`), texto `sobre` (300, entrelinha 1,3, escala 50 a 35) e `requisitos` em lista com marcador de 14 px quando houver; dois blocos em contorno 11 × 4 em y = 19, x = 0 e 12: rótulo (`clock` / `hourglass-medium`) e valor em 50 px, 800.
  - Vagas (`vagasN`): `passo = floor(24 / n)`, altura `passo − 1`; o primeiro nível em bloco damasco com texto `tinta`, os outros em contorno creme. Nível único: vagas 240 px, valor 130 px; mais de um: vagas 128 px, valor 84 px à direita. "por mês" (35 px, 300) só se o valor começa com "R$". "Cursos aceitos" (`books`) e `areas` no pé.
  - Cronograma (`cronoN`): `passo = min(6, floor(24 / n))`, `h = passo − 1`, corpo 64 (56 se n ≥ 7), trilho de quadrados de 20 px a cada célula até o meio da última linha, marcador damasco de 40 px por data, data em x = 3 (800, `data-data`), rótulo em x = 15 (35 px, 300, damasco, sem ícone).
  - Inscrição (`INSC.I1`): título "Como se inscrever" 110 px, 800, em 2 linhas, preso na base de uma caixa 23 × 6; passos a partir de `y0 = 6,5` com `passo = (23 − y0) / k`, fio no topo de cada passo, número `01`… em 96 px damasco, conteúdo em x = 4,5: 01 `inscricao.como` (`link-simple`) e `inscricao.url`, 02 "Anexe" (`list-checks`) e `documentos` em lista 35 px, 03 "Leia o edital na íntegra" (`file-text`) e `edital`, 04 "Dúvidas" (`envelope-simple`) e `contato`. Endereços numa linha, escala 56 a 35, 800; abaixo de `url` e `edital` a etiqueta "também no link da bio" (30 px, 300, contorno 3 px, canto 12, ícone `link-simple`).
- [ ] **Passo 4:** passam.
- [ ] **Passo 5:** commit `feat(instagram): lâminas internas de Bolsas`.

### Tarefa 6: Comandos `iniciar post`, `post` e `conferir`

**Arquivos:**
- Criar: `ferramentas/_post.mjs`
- Criar: `exemplos/img/bolsas-capa.jpg` (cópia de `.superpowers/sdd/01-artefato/spike/fotos/nt13-reuniao.jpg`, foto de post do próprio LInA)
- Modificar: `ferramentas/lina-design-system.mjs` (`AJUDA_INICIAR`, `iniciar`, `SUBCOMANDOS`, `AJUDA_CONFERIR`, `conferirCmd`)
- Testar: `ferramentas/test/post.test.mjs`

**Interfaces:**
- Consome: `validar`, `capa`, `sobre`, `vagas`, `cronograma`, `inscricao`, `fim`, `svgParaPng`.
- Produz: `gerarPost({ arquivo, saida = '.', semente? }): Promise<{ pasta, pngs: string[] }>`; `conferirPost(arquivo): Promise<{ problemas: string[], paginas: string[] }>`.

Formato do arquivo: `module.exports = { categoria: 'bolsas', legenda: '…', semente?: número, ...campos }`. `foto` relativa à pasta do arquivo. Texto alternativo gerado dos campos, uma linha por lâmina (ex.: "Capa: Mestrado e graduação · Editais 01 e 02/2026. Distrito de Inovação em Saúde da UFC. Orientação: Lara Furtado e Daniel Cardoso.").

- [ ] **Passo 1: testes que falham** (pela linha de comando, como `cli.test.mjs`)

```js
test('iniciar post cria o arquivo e não sobrescreve', () => {
  // em mkdtemp: `iniciar post --categoria bolsas teste` cria teste.post.js; segunda vez sai 2 com "já existe".
  // `iniciar post --categoria eventos` sai 2 com 'categoria "eventos" ainda não existe; disponível: bolsas'.
});
test('post gera seis PNG, seis SVG, legenda e semente', async () => {
  // `post teste.post.js --saida out`: out/teste-post/01.png … 06.png (1080 × 1350), 01.svg … 06.svg,
  // legenda.txt (legenda, linha em branco, "Texto alternativo", uma linha por lâmina), semente.txt (inteiro).
  // Segunda geração sem `semente` no arquivo: semente.txt diferente. Com `semente: 42`: 02.svg idêntico nas duas.
});
test('post com campo faltando sai 2 e lista todos', () => { /* stderr contém 'falta o campo "sobre"' e 'falta o campo "edital"' */ });
test('conferir aceita .post.js', () => { /* sai 0 no exemplo; sai 1 com "Problema: lâmina Capa: ..." quando o título não cabe; grava p-1.png … p-6.png a 50 % */ });
test('foto relativa ao arquivo, não à pasta atual', () => { /* rodar `post` de outra pasta atual: gera sem erro */ });
```

- [ ] **Passo 2:** falham.
- [ ] **Passo 3: implementar.** `iniciar post` copia `exemplos/post-bolsas.js` para `<nome>.post.js` (padrão `post.post.js`) trocando o caminho da foto por um absoluto, como o `__PLUGIN__` do documento. Sementes: `semente` do arquivo ou sorteada; lâmina i usa `semente + i`. `conferir` com `.post.js` chama `conferirPost` (sem LibreOffice nem pdftoppm): roda validação e layout, junta todos os problemas, grava as PNG reduzidas a 540 × 675 em `--saida` ou num temporário.
- [ ] **Passo 4:** passam; `node --test ferramentas/test/` inteiro passa.
- [ ] **Passo 5:** commit `feat(instagram): comandos iniciar post, post e conferir`.

### Tarefa 7: Verificação visual e registro

- [ ] **Passo 1:** `node ferramentas/lina-design-system.mjs post exemplos/post-bolsas.js --saida /tmp/x` e montar as seis PNG lado a lado; comparar com `../../specs/img/2026-12-14-instagram-post-bolsa.jpg`. Diferença de posição maior que meia célula ou de corpo: corrigir na tarefa dona.
- [ ] **Passo 2:** gerar o Fortaleza Eclética (dados de `FORM.eclet` do rascunho, foto do leão em `.superpowers/sdd/01-artefato/spike/fotos/leao01.jpg`) e comparar com `…-fortaleza.jpg`.
- [ ] **Passo 3:** mostrar as duas montagens ao dono e esperar aprovação (`CLAUDE.md` §2).
- [ ] **Passo 4:** atualizar `progress.md` e `README.md` do plano (02 vira "Motor e Bolsas"; 05 vira "Eventos").
- [ ] **Passo 5:** commit `docs(instagram): subplano 02 verificado`.
