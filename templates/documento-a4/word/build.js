// Gera os modelos Word do Documento A4 (.docx de exemplo e .dotx) a partir do HTML de referência.
// Uso (cwd = word/): node build.js  →  out/LINA-<Modelo>-exemplo.docx e out/LINA-<Modelo>.dotx
// Acrescentar um modelo: uma função de conteúdo + um objeto de tamanhos em MODELOS .
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, Header, Footer, Tab, PageNumber,
  AlignmentType, BorderStyle, LineRuleType, WidthType, TableLayoutType, TableAnchorType,
  RelativeHorizontalPosition, RelativeVerticalPosition, SectionType, LevelFormat, HeightRule,
  HorizontalPositionRelativeFrom, VerticalPositionRelativeFrom,
} = require('docx');
const { unzipSync, zipSync, strFromU8, strToU8 } = require('fflate'); // docx 9 usa fflate, não jszip
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const A = (f) => path.join(__dirname, f);
const ROOT = (f) => path.join(__dirname, '../../..', f);
const OUT = process.env.OUT ? path.resolve(process.env.OUT) : A('out'); // pasta de saída; nada relativo ao cwd

// ---------- medidas: 1 px do HTML = 15 twips = 0,75 pt ----------
const px = (n) => Math.round(n * 15);          // px para twips
const hp = (n) => Math.ceil(n * 1.5);          // tamanho de fonte em px para meio-ponto
const lh = (fonte, razao) => px(fonte * razao); // entrelinha exata em twips
const bd = (n) => Math.round(n * 6);           // espessura de borda: px para oitavos de ponto
const pts = (n) => n * 0.75;                   // px para pt (espaço de borda)
const PAGE_W = 11906, PAGE_H = 16838;          // A4
const MX = px(76), TW = PAGE_W - 2 * MX;       // margens laterais e largura do texto (9626)
const TWPX = TW / 15;                          // largura do texto em px do HTML (≈ 642)
const COL2 = { count: 2, space: px(32), equalWidth: true }; // duas colunas, entrecoluna de 32 px

const C = { ferro: 'A81F0D', umbro: '2A1A12', nata: 'FDF1CF', fioForte: 'C9B87A' };
// opacidade vira cor: mistura de fg com bg (branco por padrão)
const mix = (fg, a, bg = 'FFFFFF') => [0, 2, 4].map((i) =>
  Math.round(parseInt(fg.substr(i, 2), 16) * a + parseInt(bg.substr(i, 2), 16) * (1 - a)).toString(16).padStart(2, '0')).join('').toUpperCase();
const F = { light: 'Outfit Light', reg: 'Outfit', med: 'Outfit Medium', xbold: 'Outfit ExtraBold', mono: 'JetBrains Mono' };
const LANG = { value: 'pt-BR' };
const EXACT = LineRuleType.EXACT, DXA = WidthType.DXA;

// ---------- tamanhos por modelo ----------
// Interno: margem superior ≈ 64 + 26 + 44 px do HTML; ajustar olhando o render.
const PG = { size: { width: PAGE_W, height: PAGE_H }, margin: { top: px(134), bottom: px(64), left: MX, right: MX, header: px(64), footer: px(40) } };
const pg = (t) => ({ ...PG, margin: { ...PG.margin, ...(t.top && { top: t.top }) } }); // top: margem superior própria do modelo
const MODELOS = {
  relatorio: {
    arq: 'Relatorio',
    ref: 'REL-2026-01 · Relatório anual de atividades',
    top: px(134 + 6), // 6 px a mais: o título de 26 px do HTML fica mais baixo que a conta (−4,5 pt medidos)
    cabSecao: 1, // índice da seção onde entram cabeçalho e rodapé (a 0 é a capa, sem eles)
    // antes: empurra o bloco do título ao terço inferior da capa. No HTML o título começa a ~57 % da página
    // (≈ 516 px abaixo da linha do logo); a conta cheia dava 560 px e estourou no Word/LibreOffice
    // (altura de linha maior). 530 px: 540 estoura no LibreOffice; 10 px de folga para o Word.
    rotulo: { px: 16, fio: true, antes: px(530) },
    titulo: { font: F.xbold, bold: false, px: 56, lh: 1.02, track: -0.02 },
    secao: { px: 26, lh: 1.15, track: -0.01 },
  },
  artigo: {
    arq: 'Artigo',
    ref: 'Sobrenome et al. · Título abreviado do artigo',
    cabSecao: 0,
    primeira: 'Cadernos LInA · v. 2 · n. 1 · 2026 · p. 1–18', // cabeçalho próprio da 1ª página
    rodape: 'DOI 10.0000/cl.2026.0001',
    // o HTML dá 36 px entre cabeçalho e texto; 28 px vêm do "antes" da seção (que também separa blocos no meio da página)
    top: px(134 - 28 - 2), // 2 px a menos: tira o +1,5 pt de deriva medido contra o HTML
    rotulo: { px: 13, fio: false, antes: px(36) },
    titulo: { font: F.reg, bold: true, px: 32, lh: 1.12, track: -0.012, antes: 10 },
    secao: { px: 15, lh: 1.55, track: 0, after: 8, antes: 28 },
  },
  pop: {
    arq: 'POP',
    ref: 'POP-04 · v. 2.1 · vigência 03/2026',
    cabSecao: 0,
    subtitulo: { antes: 8, depois: 0, px: 16 }, // POP: subtítulo opcional colado ao título; a grade de metadados dá o respiro
    rodape: 'LInA · POP-04',
    total: true, // rodapé "n / total"
    top: px(134 - 28 + 7), // 28 px vêm do "antes" da seção; +7 px medidos contra o HTML. A capa perde 11 px no rótulo para ficar onde estava
    rotulo: { px: 13, fio: false, antes: px(38 - 11) },
    titulo: { font: F.reg, bold: true, px: 32, lh: 1.12, track: -0.012, antes: 10 },
    secao: { px: 18, lh: 1.2, track: 0, after: 8, antes: 28 },
  },
};

// ---------- estilos ----------
const P = (id, name, o = {}) => ({ id, name, basedOn: 'Normal', quickFormat: true, ...o, run: { language: LANG, ...o.run } });
const estilosP = (t) => [
  P('LINACorpo', 'LINA Corpo', { paragraph: { alignment: AlignmentType.BOTH, spacing: { after: px(10), line: lh(15, 1.55), lineRule: EXACT } }, run: { font: F.light, size: hp(15) } }),
  P('LINARotulo', 'LINA Rótulo', {
    next: 'LINATitulo',
    paragraph: {
      spacing: { before: t.rotulo.antes },
      ...(t.rotulo.fio && { border: { top: { style: BorderStyle.SINGLE, size: bd(2), color: C.ferro, space: pts(28) } } }),
    },
    run: { font: F.med, size: hp(t.rotulo.px), color: C.ferro, allCaps: true, characterSpacing: Math.round(px(t.rotulo.px) * 0.08) },
  }),
  P('LINATitulo', 'LINA Título', {
    next: 'LINASubtitulo',
    paragraph: { keepNext: true, spacing: { before: px(t.titulo.antes ?? 14), line: lh(t.titulo.px, t.titulo.lh), lineRule: EXACT } },
    run: { font: t.titulo.font, bold: t.titulo.bold || undefined, size: hp(t.titulo.px), characterSpacing: Math.round(px(t.titulo.px) * t.titulo.track) },
  }),
  // after: respiro de 64 px até a grade de metadados da capa; indent: max-width de 46ch (≈ 497 px) do HTML
  P('LINASubtitulo', 'LINA Subtítulo', {
    paragraph: { spacing: { before: px(t.subtitulo?.antes ?? 22), after: px(t.subtitulo?.depois ?? 64) }, indent: { right: px(TWPX - 497) } },
    run: { font: F.light, size: hp(t.subtitulo?.px ?? 18) },
  }),
  P('LINASecao', 'LINA Seção', {
    next: 'LINACorpo',
    paragraph: { keepNext: true, outlineLevel: 0, spacing: { before: px(t.secao.antes ?? 0), after: px(t.secao.after ?? 18), line: lh(t.secao.px, t.secao.lh), lineRule: EXACT } },
    run: { font: F.reg, bold: true, size: hp(t.secao.px), characterSpacing: Math.round(px(t.secao.px) * t.secao.track) },
  }),
  // título fora das colunas (Agradecimentos, Referências): no HTML a entrelinha é a normal da Outfit (1,26), não a do corpo (1,55)
  P('LINASecaoSolta', 'LINA Seção Solta', { basedOn: 'LINASecao', paragraph: { spacing: { line: lh(15, 1.26), lineRule: EXACT } } }),
  // título seguido de tabela: o HTML dá 12 px (e não 8) até a grade
  P('LINASecaoTabela', 'LINA Seção Tabela', { basedOn: 'LINASecao', paragraph: { spacing: { after: px(12) } } }),
  // seção mais abaixo na página: 36 px acima; a variante Tabela leva 12 px até lista ou tabela
  P('LINASecaoAfastada', 'LINA Seção Afastada', { basedOn: 'LINASecao', paragraph: { spacing: { before: px(36) } } }),
  P('LINASecaoAfastadaTabela', 'LINA Seção Afastada Tabela', { basedOn: 'LINASecaoAfastada', paragraph: { spacing: { after: px(12) } } }),
  P('LINASubsecao', 'LINA Subseção', {
    next: 'LINACorpo',
    paragraph: { keepNext: true, outlineLevel: 1, spacing: { before: px(36), after: px(12) } },
    run: { font: F.reg, bold: true, size: hp(18) },
  }),
  P('LINACabecalho', 'LINA Cabeçalho', {
    paragraph: {
      rightTabStop: TW,
      // linha exata da altura do logo (18,5 px): no Word o texto fica na linha de base do logo; assim sobe ≈ 3 pt, para perto do centro do HTML
      spacing: { line: px(18.5), lineRule: EXACT },
      border: { bottom: { style: BorderStyle.SINGLE, size: bd(1), color: C.fioForte, space: pts(12) } },
    },
    run: { size: hp(12) },
  }),
  P('LINARodape', 'LINA Rodapé', {
    paragraph: { rightTabStop: TW },
    run: { font: F.mono, size: hp(11), color: mix(C.umbro, 0.7) },
  }),
  P('LINANumero', 'LINA Número', { paragraph: { alignment: AlignmentType.RIGHT }, run: { font: F.mono, size: hp(13) } }),
  P('LINADireita', 'LINA Direita', { paragraph: { alignment: AlignmentType.RIGHT } }),
  P('LINAFigura', 'LINA Figura', { paragraph: { alignment: AlignmentType.CENTER, spacing: { before: px(28) } } }),
  P('LINAFiguraPasso', 'LINA Figura no Passo', { paragraph: { keepNext: true, alignment: AlignmentType.LEFT, spacing: { before: px(12) } } }), // keepNext: a figura não se separa da legenda
  P('LINALegenda', 'LINA Legenda', { paragraph: { spacing: { before: px(10), line: lh(12, 1.45), lineRule: EXACT } }, run: { size: hp(12) } }),
  P('LINAMeta', 'LINA Meta', { paragraph: { spacing: { before: px(18), line: lh(13, 1.5), lineRule: EXACT } }, run: { size: hp(13) } }),
  P('LINAMetaDireita', 'LINA Meta Direita', {
    basedOn: 'LINAMeta',
    paragraph: { alignment: AlignmentType.RIGHT, spacing: { line: lh(12, 1.5), lineRule: EXACT } },
    run: { font: F.mono, size: hp(12) },
  }),
  P('LINAMonoDireita', 'LINA Mono Direita', {
    paragraph: { alignment: AlignmentType.RIGHT, spacing: { line: lh(12, 1.6), lineRule: EXACT } },
    run: { font: F.mono, size: hp(12) },
  }),
  P('LINAEquipe', 'LINA Equipe', { paragraph: { spacing: { before: px(14), line: lh(13, 1.45), lineRule: EXACT } }, run: { size: hp(13) } }),
  // before de 24 px: respiro entre o fio e o texto; after de 24 + 3 px até a margem inferior (os 3 px tiram o +2 pt que a linha exata do LibreOffice acrescenta)
  P('LINAColofao', 'LINA Colofão', { paragraph: { spacing: { before: px(24), after: px(27), line: lh(12, 1.55), lineRule: EXACT } }, run: { size: hp(12) } }),
  // logo do colofão: entrelinha automática, senão a linha exata corta a imagem e ela sobe até o fio
  P('LINAColofaoLogo', 'LINA Colofão Logo', { basedOn: 'LINAColofao', paragraph: { spacing: { line: 240, lineRule: LineRuleType.AUTO } } }),
  // coluna mono do colofão: no HTML o parágrafo todo é de 11 px, então a entrelinha é 11 × 1,55
  P('LINAColofaoMono', 'LINA Colofão Mono', { basedOn: 'LINAColofao', paragraph: { spacing: { line: lh(11, 1.55), lineRule: EXACT } } }),
  P('LINAAutores', 'LINA Autores', { paragraph: { spacing: { before: px(18) } }, run: { size: hp(15) } }),
  P('LINAAfiliacao', 'LINA Afiliação', { paragraph: { spacing: { before: px(4) } }, run: { size: hp(12), color: mix(C.umbro, 0.75) } }),
  P('LINAResumo', 'LINA Resumo', { paragraph: { alignment: AlignmentType.BOTH, spacing: { line: lh(14, 1.55), lineRule: EXACT } }, run: { size: hp(14) } }),
  P('LINATituloTabela', 'LINA Título de Tabela', { paragraph: { keepNext: true, spacing: { before: px(28), after: px(8) } }, run: { font: F.med, size: hp(12) } }),
  P('LINAReferencia', 'LINA Referência', {
    paragraph: { alignment: AlignmentType.BOTH, keepLines: true, indent: { left: px(16), hanging: px(16) }, spacing: { after: px(8), line: lh(12, 1.5), lineRule: EXACT } },
    run: { size: hp(12) },
  }),
  // parágrafo mínimo com fio fio-forte (separa o título "Referências" das duas colunas)
  P('LINAFio', 'LINA Fio', {
    paragraph: { border: { bottom: { style: BorderStyle.SINGLE, size: bd(1), color: C.fioForte, space: 0 } }, spacing: { before: px(4), after: px(12), line: 20, lineRule: EXACT } },
    run: { size: 2 },
  }),
  // POP: Seção com fio fio-forte acima (Objetivo); passo (texto e número); lista de critérios; caixa Atenção; nota; assinatura
  P('LINASecaoFio', 'LINA Seção com Fio', {
    basedOn: 'LINASecao',
    paragraph: { spacing: { before: px(34) }, border: { top: { style: BorderStyle.SINGLE, size: bd(1), color: C.fioForte, space: pts(16) } } },
  }),
  P('LINAPasso', 'LINA Passo', { basedOn: 'LINACorpo', paragraph: { spacing: { after: 0, line: lh(15, 1.5), lineRule: EXACT } } }),
  // ponytail: marcador U+25A1 (o JetBrains Mono não tem o ☐ U+2610), indent de 24 px do HTML
  P('LINALista', 'LINA Lista', {
    basedOn: 'LINACorpo',
    paragraph: { numbering: { reference: 'lista', level: 0 }, alignment: AlignmentType.LEFT, spacing: { after: px(8), line: lh(15, 1.5), lineRule: EXACT } },
  }),
  P('LINAAtencaoTexto', 'LINA Atenção Texto', { basedOn: 'LINACorpo', paragraph: { spacing: { after: 0, line: lh(15, 1.5), lineRule: EXACT } }, run: { font: F.reg } }),
  P('LINANota', 'LINA Nota', { paragraph: { spacing: { before: px(8) } }, run: { size: hp(12), color: mix(C.umbro, 0.75) } }),
  P('LINAMonoCel', 'LINA Mono Célula', { run: { font: F.mono, size: hp(13) } }),
  P('LINAAssinatura', 'LINA Assinatura', {
    paragraph: {
      spacing: { before: px(44), after: px(24), line: lh(12, 1.26), lineRule: EXACT }, // 1,26: entrelinha normal da Outfit, como no HTML
      border: { top: { style: BorderStyle.SINGLE, size: bd(1), color: C.umbro, space: pts(8) } },
    },
    run: { size: hp(12) },
  }),
  // margem de cima do bloco do resumo do Artigo: 28 px do HTML menos 2 px, que o LibreOffice soma na linha exata
  P('LINAQuebraMedia', 'LINA Quebra Média', { paragraph: { spacing: { before: 0, after: 0, line: px(26), lineRule: EXACT } }, run: { size: 2 } }),
  // 28 px: margem de cima da caixa Atenção (a tabela de passos não deixa margem embaixo)
  P('LINAQuebraGrande', 'LINA Quebra Grande', { paragraph: { spacing: { before: 0, after: 0, line: px(28), lineRule: EXACT } }, run: { size: 2 } }),
  // parágrafo mínimo (1 pt) que fecha seção ou separa tabelas
  P('LINACanto', 'LINA Canto', { paragraph: { keepNext: true, indent: { left: -px(20), right: -px(20) }, spacing: { before: 0, after: 0, line: 240, lineRule: LineRuleType.AUTO } }, run: { size: 2 } }),
  P('LINAQuebra', 'LINA Quebra', { paragraph: { spacing: { before: 0, after: 0, line: 20, lineRule: EXACT } }, run: { size: 2 } }),
];
const estilosC = [
  { id: 'LINADestaque', name: 'LINA Destaque', quickFormat: true, run: { font: F.med, language: LANG } },
  { id: 'LINAMono', name: 'LINA Mono', quickFormat: true, run: { font: F.mono } },
  { id: 'LINAMonoTexto', name: 'LINA Mono Texto', quickFormat: true, run: { font: F.mono, size: hp(13) } }, // mono inline no texto, 13 px = 10 pt
  { id: 'LINAMonoPequeno', name: 'LINA Mono Pequeno', quickFormat: true, run: { font: F.mono, size: hp(11) } },
  { id: 'LINAFonte', name: 'LINA Fonte', quickFormat: true, run: { font: F.mono, size: hp(11), color: mix(C.umbro, 0.75) } },
  { id: 'LINAPassoNumero', name: 'LINA Passo Número', quickFormat: true, run: { font: F.mono, bold: true, color: C.ferro, size: hp(14) } },
  { id: 'LINAAtencaoRotulo', name: 'LINA Atenção Rótulo', quickFormat: true, run: { font: F.reg, bold: true, color: C.ferro } },
  { id: 'LINAContinuacao', name: 'LINA Continuação', quickFormat: true, run: { font: F.light, bold: false, color: mix(C.umbro, 0.7) } },
  { id: 'LINARotuloMeta', name: 'LINA Rótulo Meta', quickFormat: true, run: { color: mix(C.umbro, 0.7) } },
];

// Estilos de tabela: o docx não tem API; entram no styles.xml depois de gerar.
const lado = (n, cor) => cor ? `<w:${n} w:val="single" w:sz="${bd(1)}" w:space="0" w:color="${cor}"/>` : `<w:${n} w:val="nil"/>`;
const bordas = (top, bottom, h) => `<w:tblBorders>${lado('top', top)}${lado('left')}${lado('bottom', bottom)}${lado('right')}${lado('insideH', h)}${lado('insideV')}</w:tblBorders>`;
const marg = (t, l, b, r) => `<w:tblCellMar><w:top w:w="${t}" w:type="dxa"/><w:left w:w="${l}" w:type="dxa"/><w:bottom w:w="${b}" w:type="dxa"/><w:right w:w="${r}" w:type="dxa"/></w:tblCellMar>`;
const estTab = (id, nome, { pr = '', borders, shd = '', mar, extra = '' }) =>
  `<w:style w:type="table" w:customStyle="1" w:styleId="${id}"><w:name w:val="${nome}"/><w:basedOn w:val="TableNormal"/><w:uiPriority w:val="59"/><w:qFormat/>${pr}<w:tblPr>${borders}${shd}${mar}</w:tblPr>${extra}</w:style>`;
const fonteMed = `<w:rFonts w:ascii="${F.med}" w:hAnsi="${F.med}" w:eastAsia="${F.med}" w:cs="${F.med}"/>`;
const ESTILOS_TABELA = [
  // 14 px = 10,5 pt; células com 9 px em cima e embaixo; 1ª linha em Outfit Medium
  estTab('LINATabela', 'LINA Tabela', {
    pr: `<w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr><w:rPr><w:sz w:val="${hp(14)}"/><w:szCs w:val="${hp(14)}"/></w:rPr>`,
    borders: bordas(C.umbro, C.fioForte, C.fioForte), mar: marg(px(9), 0, px(9), 0),
    extra: `<w:tblStylePr w:type="firstRow"><w:rPr>${fonteMed}</w:rPr></w:tblStylePr>`,
  }),
  // Registro do POP: 13 px; só a 1ª linha tem 9 px de margem, as linhas vazias medem 30 px + 1 px de fio, como no HTML
  estTab('LINATabelaRegistro', 'LINA Tabela Registro', {
    pr: `<w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr><w:rPr><w:sz w:val="${hp(13)}"/><w:szCs w:val="${hp(13)}"/></w:rPr>`,
    borders: bordas(C.umbro, C.fioForte, C.fioForte), mar: marg(0, 0, 0, 0),
    extra: `<w:tblStylePr w:type="firstRow"><w:rPr>${fonteMed}</w:rPr><w:tcPr><w:tcMar><w:top w:w="${px(9)}" w:type="dxa"/><w:bottom w:w="${px(9)}" w:type="dxa"/></w:tcMar></w:tcPr></w:tblStylePr>`,
  }),
  estTab('LINAMetadados', 'LINA Metadados', { borders: bordas(), mar: marg(0, 0, 0, 0) }),
  estTab('LINAMetadadosFio', 'LINA Metadados Fio', { borders: bordas(C.fioForte), mar: marg(0, 0, 0, 0) }),
  // Resumo do Artigo: fio acima e abaixo; 9 + 9 px entre linhas (gap 18 do HTML), 20 px de respiro na 1ª e na última linha
  estTab('LINAMetadadosFios', 'LINA Metadados Fios', {
    borders: bordas(C.fioForte, C.fioForte), mar: marg(px(9), 0, px(9), 0),
    extra: `<w:tblStylePr w:type="firstRow"><w:tcPr><w:tcMar><w:top w:w="${px(20)}" w:type="dxa"/></w:tcMar></w:tcPr></w:tblStylePr>`
      + `<w:tblStylePr w:type="lastRow"><w:tcPr><w:tcMar><w:bottom w:w="${px(20)}" w:type="dxa"/></w:tcMar></w:tcPr></w:tblStylePr>`,
  }),
  // Passos do POP: sem fio; 7 px em cima e embaixo = 14 px entre passos
  estTab('LINAPassos', 'LINA Passos', {
    borders: bordas(), mar: marg(px(7), 0, px(7), 0),
    // 1ª e última linha sem margem externa: o 12 px até a grade vem do título e o espaço depois, do parágrafo seguinte
    extra: `<w:tblStylePr w:type="firstRow"><w:tcPr><w:tcMar><w:top w:w="0" w:type="dxa"/></w:tcMar></w:tcPr></w:tblStylePr>`
      + `<w:tblStylePr w:type="lastRow"><w:tcPr><w:tcMar><w:bottom w:w="0" w:type="dxa"/></w:tcMar></w:tcPr></w:tblStylePr>`,
  }),
  // Caixa de cantos arredondados (Atenção e Cartão gerados): a tabela do Word não arredonda. A tabela é nata; o 1º e o
  // último parágrafo da célula levam em imagem o canto de 11 px e o respiro de 16 px (nata com o branco da página fora da curva).
  // O estilo LINA Canto recua 20 px de cada lado para a imagem cobrir a margem da célula.
  estTab('LINAAtencao', 'LINA Atenção', {
    borders: bordas(), shd: `<w:shd w:val="clear" w:color="auto" w:fill="${C.nata}"/>`, mar: marg(0, px(20), 0, px(20)),
  }),
].join('');

// ---------- pós-processamento do zip ----------
// document.xml: a biblioteca emite bordas e sombras diretas; o estilo manda. styles.xml: acrescenta estilos de tabela.
function pos(buf, dotx) {
  const z = unzipSync(new Uint8Array(buf));
  const doc = strFromU8(z['word/document.xml'])
    .replace(/<w:(tblBorders|tcBorders)>[\s\S]*?<\/w:\1>/g, '').replace(/<w:(tblBorders|tcBorders)\/>/g, '').replace(/<w:shd\b[^>]*\/>/g, '');
  z['word/document.xml'] = strToU8(doc);
  z['word/styles.xml'] = strToU8(strFromU8(z['word/styles.xml']).replace('</w:styles>', ESTILOS_TABELA + '</w:styles>'));
  if (dotx) {
    z['[Content_Types].xml'] = strToU8(strFromU8(z['[Content_Types].xml'])
      .replace('wordprocessingml.document.main+xml', 'wordprocessingml.template.main+xml'));
  }
  return Buffer.from(zipSync(z));
}

// ---------- ativos (logo e figura marcadora) ----------
async function ativos() {
  // o arquivo de assets traz metadados C2PA; o "A" já vem em umbro, como no HTML
  const svg = Buffer.from(fs.readFileSync(ROOT('assets/logos/sand/lina-horizontal-ferro.svg'), 'utf8')
    .replace(/<metadata>[\s\S]*?<\/metadata>/, ''));
  const [, vw, vh] = svg.toString().match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number); // proporção do desenho
  const png = await sharp(svg, { density: 600 }).resize({ width: 600 }).png().toBuffer(); // reserva única, serve a qualquer largura
  const FW = Math.floor(TWPX); // figura de largura total
  const mkFig = (h, fw = FW) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${fw * 3}" height="${h * 3}" viewBox="0 0 ${fw} ${h}"><rect width="${fw}" height="${h}" rx="11" fill="#${C.nata}"/><text x="${fw / 2}" y="${h / 2 + 4}" text-anchor="middle" font-family="JetBrains Mono" font-size="12" fill="#${mix(C.umbro, 0.6, C.nata)}">[ figura ]</text></svg>`)).png().toBuffer();
  const figs = { 300: await mkFig(300), 260: await mkFig(260), '120x400': await mkFig(120, 400) }; // Relatório 300 px, Artigo 260 px, passo do POP 400 × 120
  // faixa do POP: padrão pontilhado (o principal), tom sobre tom: damasco sobre nata, 40 px no topo da 1ª página, de borda a borda
  for (const f of ['lina-geometry', 'lina-palette', 'lina-texture']) require(ROOT(`assets/${f}.js`)); // mesma ordem de ferramentas/_carregar.mjs
  const canto = (y) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${FW * 3}" height="48" viewBox="0 0 ${FW} 16"><rect width="${FW}" height="16" fill="#fff"/><rect y="${y}" width="${FW}" height="32" rx="11" fill="#${C.nata}"/></svg>`)).png().toBuffer();
  CANTOS = { topo: await canto(0), base: await canto(-16), w: FW };
  const FX = { w: 794, h: 40 };
  const faixaPng = await sharp(Buffer.from(globalThis.LinaTexture.render({ mode: 'dither', seed: 7, width: FX.w, height: FX.h, cells: 132, colors: ['nata', 'damasco'] })), { density: 300 })
    .resize({ width: FX.w * 3 }).png().toBuffer();
  { const { width, height } = await sharp(faixaPng).metadata(); FX.h = Math.round((FX.w * height) / width); } // a textura arredonda as linhas: altura real
  return {
    faixa: () => new ImageRun({
      type: 'png', data: faixaPng, transformation: { width: FX.w, height: FX.h },
      floating: { horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: 0 }, verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, offset: 0 }, behindDocument: true, allowOverlap: true },
      altText: { name: 'Padrão pontilhado', description: 'Faixa decorativa', title: 'Padrão pontilhado' },
    }),
    logo: (w) => new ImageRun({
      type: 'svg', data: svg, fallback: { type: 'png', data: png },
      transformation: { width: w, height: (w * vh) / vw }, altText: { name: 'LInA', description: 'LInA', title: 'LInA' },
    }),
    figura: (h = 300, w) => new ImageRun({
      type: 'png', data: figs[w ? `${h}x${w}` : h], transformation: { width: w || FW, height: h },
      altText: { name: 'Figura', description: 'Figura marcadora', title: 'Figura' },
    }),
  };
}

// ---------- blocos ----------
const r = (text, style, br) => new TextRun({ text, ...(style && { style }), ...(br && { break: br }) });
const linhas = (ls, style) => ls.map((t, i) => r(t, style, i ? 1 : 0));
const par = (style, ...c) => new Paragraph({ style, children: c.map((x) => (typeof x === 'string' ? new TextRun(x) : x)) });
const quebra = () => par('LINAQuebra');
const cel = (w, ...ps) => new TableCell({ width: { size: w, type: DXA }, children: ps });
const tabela = (estilo, colunas, rows, extra = {}) => new Table({
  style: estilo, layout: TableLayoutType.FIXED, width: { size: TW, type: DXA }, columnWidths: colunas, rows, ...extra,
});
// Grade com respiro entre colunas: colunas de conteúdo (larg, em px; a última leva o resto) e colunas vazias de largura gap.
const grade = (estilo, larg, gap, linhasCel, extra = {}) => {
  const n = larg.length + 1, g = px(gap);
  const w = larg.map(px); w.push(TW - w.reduce((s, x) => s + x, 0) - (n - 1) * g);
  const cols = w.flatMap((x, i) => (i ? [g, x] : [x]));
  const rows = linhasCel.map((cs) => new TableRow({
    cantSplit: true,
    children: cs.flatMap((ps, i) => (i ? [cel(g, new Paragraph({})), cel(w[i], ...ps)] : [cel(w[0], ...ps)])),
  }));
  return tabela(estilo, cols, rows, extra);
};

// ---------- Relatório ----------
// Capa do Relatório a partir de meta: titulo (obrigatório), subtitulo, rotulo, instituicao, local, data, laboratorio, lema,
// departamento, universidade, codigo, versao. Campo ausente: a linha some. versao entra como "v. <versao>".
const META_EXEMPLO = {
  titulo: 'Relatório anual de atividades 2026', subtitulo: 'Pesquisa, ensino e extensão do Laboratório de Modelagem da Informação',
  instituicao: 'LInA · UFC', local: 'Fortaleza', data: '2026',
  laboratorio: 'Laboratório de Modelagem da Informação', lema: 'Arte · Arquitetura · Ambiente',
  departamento: 'Departamento de Arquitetura, Urbanismo e Design', universidade: 'Universidade Federal do Ceará',
  codigo: 'REL-2026-01', versao: '1.0',
};
// Linhas estimadas de um texto quebrado por palavras, com `cpl` caracteres por linha (estimativa: sobra é segura).
const nLinhas = (t, cpl) => String(t || '').split(/\s+/).reduce((n, w) => (n.c && n.c + 1 + w.length > cpl ? { n: n.n + 1, c: w.length } : { n: n.n, c: n.c + (n.c ? 1 : 0) + w.length }), { n: 1, c: 0 }).n;
function capaRelatorio(a, m) {
  const ls = (...itens) => itens.filter(Boolean);
  // O espaço antes do rótulo empurra o título ao terço inferior, calculado para título de 2 linhas e subtítulo de 2:
  // cada linha a mais (título de 56 px, ~20 caracteres; subtítulo de 18 px, ~52) é descontada, senão a capa passa de 1 página.
  const extra = Math.max(0, nLinhas(m.titulo, 20) - 2) * 57 + (m.subtitulo ? Math.max(0, nLinhas(m.subtitulo, 52) - 2) * 23 : 0);
  return [
    tabela('LINAMetadados', [px(150), TW - px(150)], [new TableRow({ children: [
      cel(px(150), new Paragraph({ children: [a.logo(150)] })),
      cel(TW - px(150), new Paragraph({ style: 'LINAMonoDireita', children: linhas(ls(m.instituicao, ls(m.local, m.data).join(', '))) })),
    ] })]),
    new Paragraph({ style: 'LINARotulo', ...(extra && { spacing: { before: Math.max(px(40), px(530) - px(extra)) } }), children: [new TextRun(m.rotulo || 'Relatório institucional')] }),
    par('LINATitulo', m.titulo),
    ...(m.subtitulo ? [par('LINASubtitulo', m.subtitulo)] : []),
    grade('LINAMetadadosFio', [198, 198], 24, [[
      [new Paragraph({ style: 'LINAMeta', children: ls(m.laboratorio && [m.laboratorio, 'LINADestaque'], m.lema && [m.lema, null]).map(([t, e], i) => r(t, e, i)) })],
      [new Paragraph({ style: 'LINAMeta', children: linhas(ls(m.departamento, m.universidade)) })],
      [new Paragraph({ style: 'LINAMetaDireita', children: linhas(ls(m.codigo, m.versao && `v. ${m.versao}`)) })],
    ]]),
    quebra(),
  ];
}
function relatorio(a) {
  const capa = capaRelatorio(a, META_EXEMPLO);
  const nomes = (rot, ...ns) => [new Paragraph({ style: 'LINAEquipe', children: [r(rot, 'LINARotuloMeta'), ...ns.map((n) => r(n, null, 1))] })];
  const indicador = (nome) => new TableRow({ children: [
    cel(TW - 2 * px(90), par(undefined, nome)), cel(px(90), par('LINANumero', '—')), cel(px(90), par('LINANumero', '—')),
  ] });
  return [
    { page: { size: PG.size, margin: { top: px(72), bottom: px(72), left: MX, right: MX } }, children: capa },
    { type: SectionType.NEXT_PAGE, children: [par('LINASecao', '1 · Apresentação')] },
    { type: SectionType.CONTINUOUS, column: COL2, children: [
      par('LINACorpo', 'O Laboratório de Modelagem da Informação reúne pesquisadores de arquitetura, urbanismo e design em torno da informação que descreve o espaço, da escala do objeto à da paisagem. Este relatório apresenta as atividades do ano nas cinco linhas de pesquisa do grupo.'),
      par('LINACorpo', 'Cada seção descreve projetos em andamento, produção bibliográfica, orientações e parcerias. Os indicadores ao final seguem os critérios da plataforma institucional e permitem comparar o desempenho com os anos anteriores.'),
    ] },
    { type: SectionType.CONTINUOUS, children: [
      new Paragraph({ style: 'LINAFigura', children: [a.figura()] }),
      par('LINALegenda', r('Figura 1.', 'LINADestaque'), ' Legenda em Outfit 9 pt, uma linha abaixo da figura. ', r('Fonte: LInA, 2026.', 'LINAFonte')),
      par('LINASubsecao', '1.1 · Indicadores do ano'),
      tabela('LINATabela', [TW - 2 * px(90), px(90), px(90)], [
        new TableRow({ tableHeader: true, children: [
          cel(TW - 2 * px(90), par(undefined, 'Indicador')), cel(px(90), par('LINADireita', '2025')), cel(px(90), par('LINADireita', '2026')),
        ] }),
        indicador('Artigos em periódicos'),
        indicador('Orientações concluídas'),
      ], { tableLook: { firstRow: true, noHBand: true, noVBand: true } }),
      quebra(),
    ] },
    { type: SectionType.NEXT_PAGE, children: [par('LINASecao', '5 · Considerações finais')] },
    { type: SectionType.CONTINUOUS, column: COL2, children: [
      par('LINACorpo', 'Feche o documento com uma síntese do ano em dois ou três parágrafos: o que foi alcançado, o que ficou pendente e as prioridades para o próximo ciclo. Não introduza dados novos nesta seção.'),
      par('LINACorpo', 'Os anexos, quando houver, vêm antes desta página e seguem a mesma grade das páginas internas, numerados como A, B, C.'),
    ] },
    { type: SectionType.CONTINUOUS, children: [
      par('LINASubsecao', 'Equipe'),
      grade('LINAMetadadosFio', [198, 198], 24, [
        [nomes('Coordenação', 'Nome Sobrenome'), nomes('Vice-coordenação', 'Nome Sobrenome'), nomes('Pesquisadores', 'Nome Sobrenome', 'Nome Sobrenome')],
        [nomes('Pós-graduação', 'Nome Sobrenome', 'Nome Sobrenome'), nomes('Graduação', 'Nome Sobrenome', 'Nome Sobrenome'), nomes('Técnico', 'Nome Sobrenome')],
      ]),
      quebra(),
      // colofão: tabela flutuante ancorada na margem inferior (nunca caixa de texto)
      grade('LINAMetadadosFio', [110, 234], 32, [[
        [new Paragraph({ style: 'LINAColofaoLogo', children: [a.logo(110)] })],
        [new Paragraph({ style: 'LINAColofao', children: [
          r('Laboratório de Modelagem da Informação', 'LINADestaque'),
          ...['Departamento de Arquitetura, Urbanismo e Design', 'Universidade Federal do Ceará', 'Av. da Universidade, Fortaleza – CE'].map((t) => r(t, null, 1)),
        ] })],
        [new Paragraph({ style: 'LINAColofaoMono', children: [
          r('contato@lina.ufc.br', 'LINAMonoPequeno'), r('lina.ufc.br', 'LINAMonoPequeno', 1), r('REL-2026-01 · v. 1.0 · 10/2026', 'LINAMonoPequeno', 2),
        ] })],
      ]], { float: {
        horizontalAnchor: TableAnchorType.MARGIN, verticalAnchor: TableAnchorType.MARGIN,
        relativeHorizontalPosition: RelativeHorizontalPosition.LEFT, relativeVerticalPosition: RelativeVerticalPosition.BOTTOM,
      } }),
      quebra(),
    ] },
  ];
}
MODELOS.relatorio.conteudo = relatorio;

// ---------- Artigo ----------
// Capa do Artigo a partir de meta: titulo e autores ({ nome, afiliacao }[]) obrigatórios; rotulo (padrão "Artigo"), resumo,
// palavrasChave (string[]). Os índices ¹ ² saem da ordem das afiliações distintas (até 9). revista, doi e tituloCurto
// não entram na capa: viram cabeçalho da 1ª página, rodapé e cabeçalho das demais (doDocumento).
const META_ARTIGO = {
  titulo: 'Título do artigo em até três linhas, com subtítulo após dois-pontos se necessário',
  autores: [{ nome: 'Nome Sobrenome', afiliacao: 'Universidade Federal do Ceará' }, { nome: 'Nome Sobrenome', afiliacao: 'Universidade Federal do Ceará' }, { nome: 'Nome Sobrenome', afiliacao: 'Instituição' }],
  resumo: 'Resumo de até 250 palavras, em parágrafo único: objetivo, método, resultados e\u00A0conclusão. O resumo ocupa a largura total e é separado do corpo por dois fios areia.',
  palavrasChave: ['três a cinco termos', 'separados por ponto e vírgula'],
};
function capaArtigo(a, m) {
  const SUP = '¹²³⁴⁵⁶⁷⁸⁹';
  const afs = [...new Set(m.autores.map((x) => x.afiliacao).filter(Boolean))];
  if (afs.length > 9) throw new Error('meta.autores: no máximo 9 afiliações distintas');
  const idx = (x) => (x.afiliacao ? SUP[afs.indexOf(x.afiliacao)] : '');
  const res = [m.resumo && ['Resumo', m.resumo], m.palavrasChave?.length && ['Palavras-chave', m.palavrasChave.join('; ')]].filter(Boolean);
  return [
    par('LINARotulo', m.rotulo || 'Artigo'),
    par('LINATitulo', m.titulo),
    par('LINAAutores', ...m.autores.flatMap((x, i, l) => [r(x.nome, 'LINADestaque'), idx(x) + (i < l.length - 1 ? ' · ' : '')])),
    ...(afs.length ? [par('LINAAfiliacao', afs.map((x, i) => `${SUP[i]} ${x}`).join(' · '))] : []),
    ...(res.length ? [
      par('LINAQuebraMedia'),
      grade('LINAMetadadosFios', [110], 18, res.map(([k, v]) => [[par('LINAResumo', r(k, 'LINADestaque'))], [par('LINAResumo', v)]]),
        { tableLook: { firstRow: true, lastRow: true, noHBand: true, noVBand: true } }),
    ] : []),
    quebra(),
  ];
}
function artigo(a) {
  const C1 = SectionType.CONTINUOUS, PROX = SectionType.NEXT_PAGE;
  // 2 colunas seguidas sempre de seção contínua de 1 coluna: é ela que equilibra as colunas
  const corpo = (...ts) => ts.map((t) => par('LINACorpo', t));
  const w3 = [TW - 2 * px(110), px(110), px(110)];
  const linha = (nome) => new TableRow({ children: [cel(w3[0], par(undefined, nome)), cel(w3[1], par('LINAMonoCel', '—')), cel(w3[2], par('LINAMonoCel', '—'))] });
  const ref = (...c) => par('LINAReferencia', ...c);
  const doi = (d) => r(d, 'LINAMonoPequeno');
  const meta = (...c) => [new Paragraph({ style: 'LINAColofao', children: c })];
  return [
    { children: capaArtigo(a, META_ARTIGO) },
    { type: C1, column: COL2, children: [
      par('LINASecao', '1 · Introdução'),
      ...corpo('O corpo do artigo corre em duas colunas de 79 mm com 8 mm de entrecoluna. Seções numeradas em Bold no mesmo corpo do texto; não há recuo de primeira linha, e os parágrafos se separam por meia linha.',
        'Citações seguem a norma da publicação. Notas vão ao pé da coluna em 9 pt. Figuras ocupam uma coluna ou a largura total e sempre trazem legenda e fonte.'),
    ] },
    { type: C1, children: [quebra()] },
    { type: PROX, column: COL2, children: [
      par('LINASecao', '2 · Método'),
      ...corpo('Descreva o recorte, os dados e os procedimentos em ordem de execução. Quando o método se apoiar em ferramenta própria, nomeie a versão e o repositório em mono no próprio texto.',
        'As subseções usam numeração decimal (2.1, 2.2) em Medium, sem quebra de coluna antes delas.'),
    ] },
    { type: C1, children: [
      new Paragraph({ style: 'LINAFigura', children: [a.figura(260)] }),
      par('LINALegenda', r('Figura 2.', 'LINADestaque'), ' Figuras de largura total interrompem as duas colunas e voltam a elas logo abaixo. ', r('Fonte: LInA, 2026.', 'LINAFonte')),
    ] },
    { type: C1, column: COL2, children: [
      par('LINASecao', '3 · Resultados'),
      ...corpo('Apresente os resultados na mesma ordem das perguntas da introdução. Tabelas trazem título acima e fonte abaixo; figuras, legenda abaixo.',
        'Números em tabela vão em mono, alinhados, com a mesma quantidade de casas decimais por coluna.'),
    ] },
    { type: C1, children: [
      par('LINATituloTabela', 'Tabela 1. Título da tabela acima dela, em uma linha.'),
      tabela('LINATabela', w3, [
        new TableRow({ tableHeader: true, children: [cel(w3[0], par(undefined, 'Recorte')), cel(w3[1], par(undefined, 'Elementos')), cel(w3[2], par(undefined, 'Relações'))] }),
        linha('Centro'), linha('Benfica'), linha('Aldeota'),
      ], { tableLook: { firstRow: true, noHBand: true, noVBand: true } }),
      quebra(),
    ] },
    { type: PROX, column: COL2, children: [
      par('LINASecao', '5 · Conclusão'),
      ...corpo('Retome o objetivo em uma frase, responda a ele com os resultados e indique o alcance e os limites do trabalho. Termine com os próximos passos da pesquisa.'),
    ] },
    { type: C1, children: [
      par('LINASecaoSolta', 'Agradecimentos'),
      par('LINAResumo', 'Agências de fomento, número do processo e pessoas que contribuíram sem autoria.'),
      par('LINASecaoSolta', 'Referências'),
      par('LINAFio'),
      quebra(),
    ] },
    { type: C1, column: COL2, children: [
      ref('BERTALANFFY, Ludwig von. ', r('Teoria geral dos sistemas', 'LINADestaque'), '. Petrópolis: Vozes, 1975.'),
      ref('SOBRENOME, Nome. Título do capítulo. ', r('In', 'LINADestaque'), ': SOBRENOME, Nome (org.). ', r('Título do livro', 'LINADestaque'), '. Cidade: Editora, ano. p. 00–00.'),
      ref('SOBRENOME, Nome; SOBRENOME, Nome. Título do artigo. ', r('Periódico', 'LINADestaque'), ', v. 0, n. 0, p. 00–00, ano. DOI: ', doi('10.0000/0000'), '.'),
      ref('VIEIRA, Jorge de Albuquerque. Organização e sistemas. ', r('Informática na educação: teoria & prática', 'LINADestaque'), ', Porto Alegre, v. 3, n. 1, 2000. DOI: ', doi('10.22456/1982-1654.6363'), '.'),
      ref('SOBRENOME, Nome. ', r('Título da tese', 'LINADestaque'), '. Tese (Doutorado em Arquitetura) — Universidade, Cidade, ano.'),
    ] },
    { type: C1, children: [
      quebra(),
      // correspondência, histórico e licença: tabela flutuante ancorada na margem inferior (nunca caixa de texto)
      grade('LINAMetadadosFio', [198, 198], 24, [[
        meta(r('Correspondência', 'LINARotuloMeta'), r('Nome Sobrenome', null, 1), r('nome@ufc.br', 'LINAMonoPequeno', 1)),
        meta(r('Histórico', 'LINARotuloMeta'), r('recebido 12/02/2026', 'LINAMonoPequeno', 1), r('aceito 30/04/2026', 'LINAMonoPequeno', 1)),
        meta(r('Licença', 'LINARotuloMeta'), r('CC BY 4.0. Permitida a reprodução com citação da fonte.', null, 1)),
      ]], { float: {
        horizontalAnchor: TableAnchorType.MARGIN, verticalAnchor: TableAnchorType.MARGIN,
        relativeHorizontalPosition: RelativeHorizontalPosition.LEFT, relativeVerticalPosition: RelativeVerticalPosition.BOTTOM,
      } }),
      quebra(),
    ] },
  ];
}
MODELOS.artigo.conteudo = artigo;

// ---------- POP ----------
const META_POP = {
  titulo: 'Nome do procedimento, começando por um substantivo de ação', subtitulo: 'Subtítulo opcional: para quem é o procedimento', responsavel: 'Coordenação técnica', aplicaSe: 'edifício · objeto', duracao: '≈ 4 h',
  historico: [
    { versao: '1.0', data: '05/2024', alteracao: 'Emissão inicial.' },
    { versao: '2.0', data: '08/2025', alteracao: 'Inclusão da tabela de parâmetros por escala.' },
    { versao: '2.1', data: '03/2026', alteracao: 'Ajuste do padrão de nome de arquivo.' },
  ],
  relacionados: ['POP-03 Calibração do escâner', 'POP-07 Registro de nuvens de pontos'], assinaturas: {},
};
// Capa do POP a partir de meta: titulo obrigatório; rotulo (padrão "Procedimento operacional padrão"), responsavel, aplicaSe, duracao.
// numero, versao: cabeçalho e rodapé (doDocumento). Campo ausente: a coluna fica vazia.
function capaPop(a, m) {
  const col = (rot, v, mono) => (v ? [new Paragraph({ style: 'LINAMeta', children: [r(rot, 'LINARotuloMeta'), r(v, mono, 1)] })] : [new Paragraph({})]);
  return [
    par('LINARotulo', a.faixa(), m.rotulo || 'Procedimento operacional padrão'),
    par('LINATitulo', m.titulo),
    ...(m.subtitulo ? [par('LINASubtitulo', m.subtitulo)] : []),
    grade('LINAMetadados', [200, 200], 20, [[col('Responsável', m.responsavel), col('Aplica-se a', m.aplicaSe), col('Duração', m.duracao, 'LINAMonoTexto')]]),
  ];
}
// c: runs do texto, ou um único { texto, extra } com parágrafos (figura e legenda) abaixo do texto
const passo = (n, ...c) => {
  const x = c.length === 1 && c[0]?.extra ? c[0] : { texto: c, extra: [] };
  // passo com figura pode quebrar entre o texto e a figura: senão a linha inteira vai para a página seguinte e deixa o título da subseção sozinho no pé
  return new TableRow({ cantSplit: !x.extra.length, children: [
    cel(px(40), par('LINAPasso', r(n, 'LINAPassoNumero'))), cel(TW - px(40), par('LINAPasso', ...x.texto), ...x.extra),
  ] });
};
const passos = (...ps) => tabela('LINAPassos', [px(40), TW - px(40)], ps.map(([n, ...c]) => passo(n, ...c)), { tableLook: { firstRow: true, lastRow: true, noHBand: true, noVBand: true } });
let CANTOS; // cantos de 11 px da caixa nata, preenchidos por ativos()
const canto = (lado) => new Paragraph({ style: 'LINACanto', children: [new ImageRun({
  type: 'png', data: CANTOS[lado], transformation: { width: CANTOS.w, height: 16 }, altText: { name: 'Canto', description: 'Canto da caixa', title: 'Canto' } })] });
// uma linha só, que não se parte: a caixa não divide entre páginas e o título antes dela não fica sozinho no pé
const CAIXA = new WeakSet(), TITULO = new WeakSet(); // POP: título seguido de caixa sai junto com ela (ver juntaTitulo)
const caixa = (...ps) => tabela('LINAAtencao', [TW], [new TableRow({ cantSplit: true, children: [cel(TW, canto('topo'), ...ps, canto('base'))] })],
  { tableLook: { noHBand: true, noVBand: true } });
const marca = (set, b) => (set.add(b), b);
// LibreOffice não prende título a tabela seguinte: título + caixa vão numa linha que não se parte
const juntaTitulo = (bs) => bs.reduce((out, b) => {
  const ant = out.at(-1);
  if (CAIXA.has(b) && TITULO.has(ant)) out[out.length - 1] = largo(tabela('LINAMetadados', [TW], [new TableRow({ cantSplit: true, children: [cel(TW, ant, b)] })]));
  else out.push(b);
  return out;
}, []);
const atencao = (t) => caixa(par('LINAAtencaoTexto', r('Atenção.', 'LINAAtencaoRotulo'), ' ', ...[].concat(t)));
// Cartão: caixa nata com título em ferro e texto ou itens; mesmo estilo de tabela da Atenção
const cartao = (titulo, corpo) => caixa(par('LINAAtencaoTexto', r(titulo, 'LINAAtencaoRotulo')), ...corpo);
const tab = (colunas, rows, estilo = 'LINATabela') => tabela(estilo, colunas, rows, { tableLook: { firstRow: true, noHBand: true, noVBand: true } });
const mono = (t) => par('LINAMonoCel', t);
// Fim do POP a partir de meta: historico ({ versao, data, alteracao }[]), relacionados (string[]: código e título),
// assinaturas ({ elaborado, revisado, aprovado }; o bloco só sai se assinaturas existir). Parte ausente: some.
function fimPop(m) {
  const wh = [px(82), px(122), 0]; wh[2] = TW - wh[0] - wh[1];
  const hist = (v, d, t) => new TableRow({ children: [cel(wh[0], par(undefined, v)), cel(wh[1], mono(d)), cel(wh[2], par(undefined, t))] });
  const assina = (rot, nome) => [new Paragraph({ style: 'LINAAssinatura', children: [r(rot, 'LINARotuloMeta'), r(nome || 'Nome · data', null, 1)] })];
  const rel = m.relacionados || [], as = m.assinaturas;
  return [
    ...(m.historico?.length ? [
      // título e tabela vão dentro de uma linha que não se parte: saem juntos e inteiros na mesma página
      // (keepNext em célula e entre título e tabela aninhada o LibreOffice ignora)
      tabela('LINAMetadados', [TW], [new TableRow({ cantSplit: true, children: [cel(TW, par('LINASecaoAfastadaTabela', 'Histórico de revisões'), tab(wh, [
        new TableRow({ children: [cel(wh[0], par(undefined, 'Versão')), cel(wh[1], par(undefined, 'Data')), cel(wh[2], par(undefined, 'Alteração'))] }),
        ...m.historico.map((h) => hist(h.versao, h.data, h.alteracao)),
      ]), new Paragraph({ style: 'LINAQuebra' }))] })]),
    ] : []),
    ...(rel.length ? [
      par('LINASecaoAfastada', 'Documentos relacionados'),
      // código do documento (POP-03, REL-2026-01) em mono; título sem código sai todo em texto
      par('LINACorpo', ...rel.flatMap((s, i) => { const [c, ...resto] = s.split(' '), fim = i < rel.length - 1 ? ' · ' : '';
        return /^[A-Z]+-[\d-]+$/.test(c) ? [r(c, 'LINAMonoTexto'), ` ${resto.join(' ')}${fim}`] : [`${s}${fim}`]; })),
    ] : []),
    quebra(),
    ...(as ? [
      // assinaturas: tabela flutuante ancorada na margem inferior (nunca caixa de texto); linha umbro = borda do parágrafo
      grade('LINAMetadados', [198, 198], 24, [[assina('Elaborado por', as.elaborado), assina('Revisado por', as.revisado), assina('Aprovado por', as.aprovado)]], { float: {
        horizontalAnchor: TableAnchorType.MARGIN, verticalAnchor: TableAnchorType.MARGIN,
        relativeHorizontalPosition: RelativeHorizontalPosition.LEFT, relativeVerticalPosition: RelativeVerticalPosition.BOTTOM,
      } }),
      quebra(),
    ] : []),
  ];
}
function pop(a) {
  const PROX = SectionType.NEXT_PAGE;
  const wp = [px(130 + 12), px(130)]; wp.unshift(TW - wp[0] - wp[1]);
  const wr = [px(112), 0, px(152), px(90)]; wr[1] = TW - wr[0] - wr[2] - wr[3];
  const vazia = () => new TableRow({ cantSplit: true, height: { value: px(31), rule: HeightRule.EXACT }, children: wr.map((w) => cel(w, new Paragraph({}))) });
  const esc = (nome, res, dist) => new TableRow({ children: [cel(wp[0], par(undefined, nome)), cel(wp[1], mono(res)), cel(wp[2], mono(dist))] });
  return [
    { children: [
      ...capaPop(a, META_POP),
      par('LINASecaoFio', 'Objetivo'),
      par('LINACorpo', 'Uma ou duas frases sobre o resultado que o procedimento garante, não sobre as tarefas.'),
      cartao('Você vai precisar de', [par('LINAAtencaoTexto', 'Equipamento · acessório · ficha de campo · mídia de cópia')]),
      par('LINAQuebraGrande'),
      par('LINASecaoTabela', r('01', 'LINAPassoNumero'), '  Procedimento'),
      passos(
        ['01', 'Cada passo começa com um verbo no imperativo e descreve uma única ação.'],
        ['02', { texto: ['Quando o passo mostra uma tela, a figura vem logo abaixo dele, na coluna do texto.'], extra: [
          new Paragraph({ style: 'LINAFiguraPasso', children: [a.figura(120, 400)] }),
          par('LINALegenda', r('Figura 1.', 'LINADestaque'), ' Legenda da figura do passo.')] }],
        ['03', 'Valores e parâmetros remetem a tabelas numeradas, não ao texto corrido.'],
        ['04', 'Nomes de arquivo e caminhos vão em mono: ', r('AAAA-MM-DD_local_E01', 'LINAMonoTexto'), '.'],
      ),
      par('LINAQuebraGrande'),
      atencao('Uma caixa por página, no máximo, para riscos ao equipamento ou às pessoas.'),
      quebra(),
    ] },
    { type: PROX, children: [
      par('LINASecaoTabela', 'Procedimento ', r('(continuação)', 'LINAContinuacao')),
      passos(
        ['05', 'A numeração continua entre páginas; nunca reinicie a contagem.'],
        ['06', 'Quando um passo depender de condição, escreva a condição primeiro: “Se a prévia falhar, repita o passo 04.”'],
        ['07', 'Agrupe passos longos em etapas com subtítulo, mantendo a numeração corrida.'],
        ['08', 'O último passo é sempre o de registro: o que salvar, onde e com que nome.'],
      ),
      par('LINATituloTabela', 'Tabela 1. Parâmetros por escala do objeto.'),
      tab(wp, [
        new TableRow({ tableHeader: true, children: [cel(wp[0], par(undefined, 'Escala')), cel(wp[1], par(undefined, 'Resolução')), cel(wp[2], par(undefined, 'Distância'))] }),
        esc('objeto', '— mm', '— m'), esc('edifício', '— mm', '— m'), esc('cidade', '— mm', '— m'),
      ]),
      par('LINANota', 'Valores de referência; ajuste conforme o manual do equipamento.'),
      par('LINASecaoAfastadaTabela', 'Critérios de aceitação'),
      par('LINALista', 'Cada estação compartilha ao menos três alvos com a anterior.'),
      par('LINALista', 'O erro de registro não excede o valor da tabela 1.'),
      par('LINALista', 'Todos os arquivos estão no servidor com o nome padrão.'),
      quebra(), // sem ela o LibreOffice desconta o espaço depois da lista do início da página seguinte
    ] },
    { type: PROX, children: [
      par('LINASecao', 'Registro de execução'),
      par('LINACorpo', 'Preencha uma linha por execução e arquive esta folha com os dados.'),
      tab(wr, [
        new TableRow({ tableHeader: true, children: [cel(wr[0], par(undefined, 'Data')), cel(wr[1], par(undefined, 'Local / estações')), cel(wr[2], par(undefined, 'Operador')), cel(wr[3], par(undefined, 'Conferido'))] }),
        vazia(), vazia(), vazia(), vazia(), vazia(),
      ], 'LINATabelaRegistro'),
      ...fimPop(META_POP),
    ] },
  ];
}
MODELOS.pop.conteudo = pop;

// ---------- peças do documento do aluno ----------
// Cada peça devolve Paragraph/Table (ou array deles). Figuras e tabelas com título numeram sozinhas.
// altMax: altura máxima da figura em px (altura útil da página menos a legenda).
const LARGO = new WeakSet(); // blocos de largura total: no Artigo interrompem as duas colunas
const largo = (bs) => { [].concat(bs).forEach((b) => LARGO.add(b)); return bs; };
function pecas(a, dir, altMax, modelo) {
  let nFig = 0, nTab = 0;
  // texto do aluno: trechos entre crases viram mono (caminho, comando, nome de arquivo)
  const t = (x) => String(x).split(/`([^`]+)`/).map((c, i) => (i % 2 ? r(c, 'LINAMonoTexto') : c)).filter((c) => c !== '');
  // imagem lida do disco: devolve o parágrafo da figura e o da legenda, numerados; largura em px, limitada a `max`.
  // recorte: [topo, direita, base, esquerda] em % da imagem, como o inset() do CSS; corta uma cópia, nunca o arquivo
  const imagem = (caminho, legenda, { fonte, largura, max, recorte }) => {
    const arq = path.resolve(dir, caminho);
    if (!fs.existsSync(arq)) throw new Error(`imagem '${caminho}' não existe (caminho relativo à pasta do documento)`);
    const n = ++nFig; // numera já: a leitura da imagem é assíncrona
    return sharp(arq).metadata().then(({ width, height, format, orientation = 1 }) => {
      const jpg = format === 'jpeg';
      // EXIF: gira os pixels e troca largura e altura (orientação 5 a 8 é de lado)
      if (orientation >= 5) [width, height] = [height, width];
      let corte;
      if (recorte) {
        if (!Array.isArray(recorte) || recorte.length !== 4 || recorte.some((v) => !(v >= 0 && v < 100)) || recorte[0] + recorte[2] >= 100 || recorte[1] + recorte[3] >= 100)
          throw new Error(`recorte de '${caminho}': use [topo, direita, base, esquerda] em %, cada um de 0 a 99, sobrando imagem`);
        const [t0, d, b, e] = recorte.map((v) => v / 100);
        corte = { left: Math.round(width * e), top: Math.round(height * t0), width: Math.round(width * (1 - e - d)), height: Math.round(height * (1 - t0 - b)) };
        [width, height] = [corte.width, corte.height];
      }
      const lg = Math.min(largura ?? max, max); // largura acima da útil é limitada a ela
      let alt = Math.round((lg * height) / width), larg = lg;
      if (alt > altMax) { alt = altMax; larg = Math.round((altMax * width) / height); } // alta demais: reduz na mesma proporção
      const ler = corte ? sharp(arq).rotate().extract(corte).png().toBuffer()
        : orientation > 1 ? sharp(arq).rotate().toBuffer() : jpg || format === 'png' ? Promise.resolve(fs.readFileSync(arq)) : sharp(arq).png().toBuffer();
      return ler.then((data) => [
        new ImageRun({ type: jpg && !corte ? 'jpg' : 'png', data, transformation: { width: larg, height: alt }, altText: { name: legenda, description: legenda, title: legenda } }),
        par('LINALegenda', r(`Figura ${n}.`, 'LINADestaque'), ' ', ...t(legenda), ...(fonte ? [' ', r(`Fonte: ${fonte}`, 'LINAFonte')] : [])),
      ]);
    });
  };
  const PASSO_MAX = Math.floor(TWPX) - 40; // figura sob o passo: coluna do texto
  const p = {
    // POP: "1 · Nome" vira número de dois dígitos em mono ferro antes do nome
    secao: (x) => {
      const m = modelo === 'pop' && String(x).match(/^(\d+)\s*·\s*(.+)$/);
      return marca(TITULO, m ? par('LINASecao', r(m[1].padStart(2, '0'), 'LINAPassoNumero'), `  ${m[2]}`) : par('LINASecao', x));
    },
    subsecao: (x) => marca(TITULO, par('LINASubsecao', x)),
    paragrafo: (x) => par('LINACorpo', ...t(x)),
    lista: (itens) => itens.map((x) => par('LINALista', ...t(x))),
    nota: (x) => par('LINANota', ...t(x)),
    tabela: ({ titulo, cab, linhas: ls = [], fonte, nota } = {}) => {
      if (!Array.isArray(cab) || !cab.length) throw new Error('tabela: cab é obrigatório (lista com os títulos das colunas)');
      ls.forEach((l, i) => { if (!Array.isArray(l) || l.length !== cab.length) throw new Error(`tabela '${titulo ?? ''}': linha ${i + 1} tem ${Array.isArray(l) ? l.length : 0} células; cab tem ${cab.length}`); });
      const w = Math.floor(TW / cab.length), cols = cab.map((_, i) => (i ? w : TW - w * (cab.length - 1)));
      const linha = (cs, head) => new TableRow({ tableHeader: head, children: cs.map((x, i) => cel(cols[i], par(undefined, ...t(x)))) });
      return largo([
        ...(titulo ? [par('LINATituloTabela', `Tabela ${++nTab}. ${titulo}`)] : []),
        tabela('LINATabela', cols, [linha(cab, true), ...ls.map((l) => linha(l))], { tableLook: { firstRow: true, noHBand: true, noVBand: true } }),
        ...(fonte ? [par('LINANota', r(`Fonte: ${fonte}`, 'LINAFonte'))] : []),
        ...(nota ? [par('LINANota', ...t(nota))] : []),
        ...(fonte || nota ? [] : [quebra()]),
      ]);
    },
    figura: (caminho, legenda, { fonte, largura = Math.floor(TWPX), recorte } = {}) =>
      imagem(caminho, legenda, { fonte, largura, recorte, max: Math.floor(TWPX) }).then(([img, leg]) => largo([new Paragraph({ style: 'LINAFigura', children: [img] }), leg])),
    // passo: texto, ou { texto, figura, legenda, largura, recorte, fonte } com a figura logo abaixo do texto, na coluna do passo
    passos: (itens) => Promise.all(itens.map((it, i) => {
      const n = String(i + 1).padStart(2, '0');
      if (typeof it === 'string') return [n, ...t(it)];
      if (!it?.texto) throw new Error(`passos: item ${i + 1} precisa de texto (string ou { texto, figura, legenda })`);
      if (!it.figura) return [n, ...t(it.texto)];
      return imagem(it.figura, it.legenda || '', { fonte: it.fonte, largura: it.largura ?? 400, recorte: it.recorte, max: PASSO_MAX }).then(([img, leg]) =>
        [n, { texto: t(it.texto), extra: [new Paragraph({ style: 'LINAFiguraPasso', children: [img] }), leg] }]);
    })).then((ps) => largo([passos(...ps), par('LINAQuebraGrande')])),
    atencao: (x) => largo([marca(CAIXA, atencao(t(x))), par('LINAQuebraGrande')]),
    // cartão: caixa nata com título; corpo é texto ou lista de itens
    cartao: (titulo, corpo) => largo([marca(CAIXA, cartao(titulo, Array.isArray(corpo) ? corpo.map((x) => par('LINALista', ...t(x))) : [par('LINAAtencaoTexto', ...t(corpo))])), par('LINAQuebraGrande')]),
    referencias: (itens) => [par('LINASecaoAfastada', 'Referências'), ...itens.map((x) => par('LINAReferencia', x))],
  };
  return new Proxy(p, { get: (o, k) => {
    if (typeof k !== 'string' || Object.hasOwn(o, k)) return o[k];
    throw new Error(`peça '${k}' não existe; peças: ${Object.keys(o).join(', ')}`);
  } });
}

// Documento do aluno: DOC=<arquivo.js> gera só <OUT>/documento.docx. Módulo: { modelo, meta, conteudo(p) }.
async function doDocumento(a) {
  const doc = path.resolve(process.env.DOC), mod = require(doc);
  if (!mod.modelo) throw new Error("o arquivo não define o modelo; use module.exports = { modelo: 'relatorio' | 'artigo' | 'pop', meta, conteudo }");
  if (!['relatorio', 'artigo', 'pop'].includes(mod.modelo)) throw new Error(`modelo '${mod.modelo}' não existe; use relatorio, artigo ou pop`);
  if (typeof mod.conteudo !== 'function') throw new Error('conteudo deve ser uma função (p) => [...]');
  const meta = mod.meta || {};
  if (!meta.titulo) throw new Error('meta.titulo é obrigatório');
  const base = { ...MODELOS[mod.modelo], arq: meta.titulo };
  let t;
  if (mod.modelo === 'relatorio') {
    const curto = meta.tituloCurto || meta.titulo;
    t = { ...base, ref: meta.codigo ? `${meta.codigo} · ${curto}` : curto };
  } else if (mod.modelo === 'artigo') {
    if (!Array.isArray(meta.autores) || !meta.autores.length) throw new Error('meta.autores é obrigatório (lista de { nome, afiliacao })');
    if (meta.autores.some((x) => !x?.nome)) throw new Error('meta.autores: cada autor precisa de nome');
    const sobrenome = meta.autores[0].nome.trim().split(/\s+/).at(-1);
    t = { ...base, ref: `${sobrenome}${meta.autores.length > 1 ? ' et al.' : ''} · ${meta.tituloCurto || meta.titulo}`, primeira: meta.revista ?? '', rodape: meta.doi && `DOI ${meta.doi}` };
  } else {
    t = { ...base, ref: meta.numero ? `${meta.numero} · ${meta.tituloCurto || meta.titulo}` : meta.tituloCurto || meta.titulo, rodape: meta.numero && `LInA · ${meta.numero}${meta.versao ? ` · v. ${meta.versao}` : ''}` };
  }
  const altMax = Math.floor((PAGE_H - pg(t).margin.top - PG.margin.bottom) / 15) - 100; // 100 px: espaço acima e legenda
  // peças podem ser assíncronas (figura lê a imagem): resolve tudo, achata
  let corpo = (await Promise.all([].concat(mod.conteudo(pecas(a, path.dirname(doc), altMax, mod.modelo))).flat(Infinity))).flat(Infinity);
  if (mod.modelo === 'pop') corpo = juntaTitulo(corpo); // uma coluna só: juntar não mexe na largura
  // texto em duas colunas; figura e tabela (LARGO) interrompem em seção de 1 coluna; a última leva uma seção de 1 coluna que equilibra as colunas
  const duasColunas = (capa, tipo1) => {
    const grupos = [];
    for (const b of corpo) {
      const l = LARGO.has(b), u = grupos.at(-1);
      if (u?.l === l) u.children.push(b); else grupos.push({ l, children: [b] });
    }
    return [
      capa,
      ...grupos.map(({ l, children }) => ({ type: SectionType.CONTINUOUS, ...(l ? {} : { column: COL2 }), children })),
      ...(grupos.at(-1)?.l ? [] : [{ type: SectionType.CONTINUOUS, children: [quebra()] }]),
    ].map((s, i) => (i === 1 ? { ...s, type: tipo1 } : s));
  };
  let secoes;
  if (mod.modelo === 'relatorio') {
    secoes = duasColunas({ page: { size: PG.size, margin: { top: px(72), bottom: px(72), left: MX, right: MX } }, children: capaRelatorio(a, meta) }, SectionType.NEXT_PAGE);
  } else if (mod.modelo === 'artigo') {
    secoes = duasColunas({ children: capaArtigo(a, meta) }, SectionType.CONTINUOUS);
  } else {
    secoes = [{ children: [...capaPop(a, meta), ...corpo, ...fimPop(meta)] }];
  }
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'documento.docx'), pos(await empacotar(a, t, secoes), false));
}

// ---------- montagem ----------
const fonte = (f) => fs.readFileSync(ROOT('assets/fonts/' + f));
const FONTES = [
  { name: F.light, data: fonte('Outfit-Light.ttf') },
  { name: F.reg, data: fonte('Outfit-Regular.ttf'), bold: fonte('Outfit-Bold.ttf') },
  { name: F.med, data: fonte('Outfit-Medium.ttf') },
  { name: F.xbold, data: fonte('Outfit-ExtraBold.ttf') },
  { name: F.mono, data: fonte('JetBrainsMono-Regular.ttf'), bold: fonte('JetBrainsMono-Bold.ttf') },
];

// Monta o Document do modelo t com as seções dadas e devolve o buffer do .docx.
async function empacotar(a, t, conteudo) {
  const cab = (txt) => new Header({ children: [new Paragraph({ style: 'LINACabecalho', children: [a.logo(54), new TextRun({ children: [new Tab(), txt], style: 'LINAMono' })] })] });
  const rodape = () => new Footer({ children: [new Paragraph({ style: 'LINARodape', children: [new TextRun({ children: [t.rodape || 'LInA · UFC', new Tab(), PageNumber.CURRENT, ...(t.total ? [' / ', PageNumber.TOTAL_PAGES] : [])] })] })] });
  // conteudo: as seções; a de índice t.cabSecao leva cabeçalho e rodapé, as seguintes herdam (a numeração
  // continua). Relatório: a 0 é a capa, sem eles, e conta como página 1. t.primeira: cabeçalho próprio da 1ª página.
  const sections = conteudo.map(({ children, page, ...props }, i) => ({
    properties: { page: page || pg(t), ...props, ...(t.primeira !== undefined && i === t.cabSecao && { titlePage: true }) },
    children,
    ...(i === t.cabSecao && {
      headers: { default: cab(t.ref), ...(t.primeira !== undefined && { first: cab(t.primeira) }) },
      footers: { default: rodape(), ...(t.primeira !== undefined && { first: rodape() }) },
    }),
  }));
  const doc = new Document({
    creator: 'LInA · UFC', title: `LInA · ${t.arq}`, description: 'Modelo Word do Documento A4 (LInA Design System)',
    fonts: FONTES, hyphenation: { autoHyphenation: true },
    styles: {
      default: { document: { run: { font: F.light, size: hp(15), color: C.umbro, language: LANG } } },
      paragraphStyles: estilosP(t), characterStyles: estilosC,
    },
    numbering: { config: [{ reference: 'lista', levels: [{
      level: 0, format: LevelFormat.BULLET, text: '\u25A1', alignment: AlignmentType.LEFT,
      style: { paragraph: { indent: { left: px(24), hanging: px(24) } }, run: { font: F.mono, size: hp(15) } },
    }] }] },
    sections,
  });
  return Packer.toBuffer(doc);
}

async function main() {
  const a = await ativos();
  if (process.env.DOC) return doDocumento(a);
  fs.mkdirSync(OUT, { recursive: true });
  for (const t of Object.values(MODELOS)) {
    const buf = await empacotar(a, t, t.conteudo(a));
    fs.writeFileSync(path.join(OUT, `LINA-${t.arq}-exemplo.docx`), pos(buf, false));
    fs.writeFileSync(path.join(OUT, `LINA-${t.arq}.dotx`), pos(buf, true));
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
