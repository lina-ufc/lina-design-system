import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const JSZip = createRequire(new URL('../../templates/apresentacao/potx/package.json', import.meta.url))('jszip');
const sharp = createRequire(new URL('../../templates/documento-a4/word/package.json', import.meta.url))('sharp');
const build = fileURLToPath(new URL('../../templates/documento-a4/word/build.js', import.meta.url));
const png = fileURLToPath(new URL('../../assets/logos-institutions/funcap/funcap-horizontal-cor.png', import.meta.url));

// grava o documento do aluno numa pasta temporária e roda o gerador com DOC e OUT
function gera(corpo) {
  const dir = mkdtempSync(join(tmpdir(), 'lina-doc-'));
  const doc = join(dir, 'x.documento.js');
  writeFileSync(doc, corpo);
  const out = join(dir, 'out');
  const r = spawnSync(process.execPath, [build], { encoding: 'utf8', env: { ...process.env, DOC: doc, OUT: out } });
  return { dir, out, ...r };
}
const limpa = (g) => rmSync(g.dir, { recursive: true, force: true });

test('relatório mínimo', async () => {
  const g = gera(`module.exports = {
    modelo: 'relatorio',
    meta: { titulo: 'P&D <teste> "aspas" ação' },
    conteudo: (p) => [
      p.secao('Introdução'),
      p.paragrafo('Texto & mais texto.'),
      p.lista(['um', 'dois']),
      p.tabela({ titulo: 'Valores', cab: ['A', 'B'], linhas: [['a & b', '1'], ['c', '2']], fonte: 'LInA', nota: 'Obs.' }),
      p.nota('Uma nota.'),
      p.figura(${JSON.stringify(png)}, 'Logo', { fonte: 'FUNCAP' }),
      p.referencias(['SOBRENOME, N. Título. 2026.']),
    ],
  };`);
  try {
    assert.equal(g.status, 0, g.stderr);
    assert.deepEqual(readdirSync(g.out), ['documento.docx']);
    const z = await JSZip.loadAsync(readFileSync(join(g.out, 'documento.docx')));
    const xml = await z.file('word/document.xml').async('string');
    assert.ok(xml.includes('ação') && /(&quot;|")aspas(&quot;|")/.test(xml), 'acento ou aspas do título');
    for (const s of ['P&amp;D &lt;teste&gt;', 'LINASecao', 'LINALista', 'LINANota', 'LINAReferencia', 'LINATituloTabela', 'LINAFigura', 'LINALegenda', 'a &amp; b', '<w:drawing>'])
      assert.ok(xml.includes(s), `falta ${s}`);
    // proporção da figura (a última imagem; a 1ª é o logo da capa)
    const ext = [...xml.matchAll(/<wp:extent cx="(\d+)" cy="(\d+)"/g)].at(-1);
    const m = readFileSync(png); // IHDR: largura e altura em 16..24
    const razao = m.readUInt32BE(16) / m.readUInt32BE(20);
    assert.ok(Math.abs(ext[1] / ext[2] / razao - 1) <= 0.01, `proporção ${ext[1] / ext[2]} vs ${razao}`);
    // cabeçalho: só o título (sem código)
    const cab = await z.file('word/header1.xml').async('string');
    assert.ok(cab.includes('P&amp;D'));
  } finally { limpa(g); }
});

const falha = (corpo, esperado) => {
  const g = gera(corpo);
  try {
    assert.notEqual(g.status, 0);
    for (const e of [].concat(esperado)) assert.ok(g.stderr.includes(e), `stderr sem "${e}":\n${g.stderr}`);
    assert.match(g.stderr, /^Error: .*$/m);
  } finally { limpa(g); }
};

test('peça inexistente', () => falha(
  `module.exports = { modelo: 'relatorio', meta: { titulo: 'T' }, conteudo: (p) => [p.foo('x')] };`,
  ["Error: peça 'foo' não existe; peças:", 'paragrafo']));

test('modelo inválido', () => falha(
  `module.exports = { modelo: 'tese', meta: { titulo: 'T' }, conteudo: () => [] };`,
  "modelo 'tese' não existe; use relatorio, artigo ou pop"));

test('sem título', () => falha(
  `module.exports = { modelo: 'relatorio', meta: {}, conteudo: () => [] };`,
  'meta.titulo é obrigatório'));

test('imagem inexistente', () => falha(
  `module.exports = { modelo: 'relatorio', meta: { titulo: 'T' }, conteudo: (p) => [p.figura('nada.png', 'x')] };`,
  "imagem 'nada.png' não existe (caminho relativo à pasta do documento)"));

// textos de todos os cabeçalhos/rodapés do .docx, em um só string
const partes = async (g, re) => {
  const z = await JSZip.loadAsync(readFileSync(join(g.out, 'documento.docx')));
  const nomes = Object.keys(z.files).filter((n) => re.test(n));
  return { z, txt: (await Promise.all(nomes.map((n) => z.file(n).async('string')))).join('\n') };
};

test('artigo mínimo', async () => {
  const g = gera(`module.exports = {
    modelo: 'artigo',
    meta: {
      titulo: 'Título do artigo', tituloCurto: 'Curto', revista: 'Revista X · v. 1', doi: '10.1/x',
      autores: [{ nome: 'Ana Silva', afiliacao: 'UFC' }, { nome: 'Bia Souza', afiliacao: 'USP' }],
      resumo: 'Resumo do trabalho.', palavrasChave: ['um', 'dois'],
    },
    conteudo: (p) => [
      p.secao('1 · Introdução'), p.paragrafo('Texto.'),
      p.tabela({ titulo: 'T', cab: ['A', 'B'], linhas: [['1', '2']] }),
      p.referencias(['SOBRENOME, N. Título. 2026.']),
    ],
  };`);
  try {
    assert.equal(g.status, 0, g.stderr);
    const { z, txt: rod } = await partes(g, /word\/footer\d*\.xml$/);
    assert.ok(rod.includes('DOI 10.1/x'), 'rodapé sem DOI');
    const cab = (await partes(g, /word\/header\d*\.xml$/)).txt;
    assert.ok(cab.includes('Silva et al. · Curto') && cab.includes('Revista X · v. 1'), 'cabeçalhos');
    const xml = await z.file('word/document.xml').async('string');
    for (const s of ['LINAResumo', 'LINAAutores', '¹', '²', 'um; dois', 'LINAReferencia']) assert.ok(xml.includes(s), `falta ${s}`);
  } finally { limpa(g); }
});

test('artigo com um autor: sem et al.', async () => {
  const g = gera(`module.exports = { modelo: 'artigo', meta: { titulo: 'Longo', autores: [{ nome: 'Ana Silva', afiliacao: 'UFC' }] }, conteudo: (p) => [p.paragrafo('x')] };`);
  try {
    assert.equal(g.status, 0, g.stderr);
    const cab = (await partes(g, /word\/header\d*\.xml$/)).txt;
    assert.ok(cab.includes('Silva · Longo') && !cab.includes('et al.'), 'cabeçalho');
  } finally { limpa(g); }
});

test('pop mínimo', async () => {
  const g = gera(`module.exports = {
    modelo: 'pop',
    meta: {
      titulo: 'Registrar nuvem', numero: 'POP-01', versao: '1.0', responsavel: 'Coordenação', aplicaSe: 'edifício', duracao: '4 h',
      historico: [{ versao: '1.0', data: '05/2026', alteracao: 'Emissão.' }], relacionados: ['POP-02 Calibração'],
      assinaturas: { elaborado: 'Ana', revisado: 'Bia', aprovado: 'Cris' },
    },
    conteudo: (p) => [p.secao('Procedimento'), p.passos(['Um.', 'Dois.', 'Três.']), p.atencao('Cuidado.')],
  };`);
  try {
    assert.equal(g.status, 0, g.stderr);
    const { z, txt: cab } = await partes(g, /word\/header\d*\.xml$/);
    assert.ok(cab.includes('POP-01 ·'), 'cabeçalho');
    const xml = await z.file('word/document.xml').async('string');
    for (const s of ['LINAPasso', 'LINAAtencao', 'Emissão.', 'POP-02', 'Cris']) assert.ok(xml.includes(s), `falta ${s}`);
  } finally { limpa(g); }
});

test('artigo sem autores', () => falha(
  `module.exports = { modelo: 'artigo', meta: { titulo: 'T' }, conteudo: () => [] };`,
  'meta.autores é obrigatório'));

test('artigo com mais de 9 afiliações', () => falha(
  `module.exports = { modelo: 'artigo', meta: { titulo: 'T', autores: Array.from({ length: 10 }, (_, i) => ({ nome: 'A B' + i, afiliacao: 'U' + i })) }, conteudo: () => [] };`,
  'meta.autores: no máximo 9 afiliações distintas'));

test('figura alta cabe na página', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'lina-alta-'));
  try {
    await sharp({ create: { width: 500, height: 2000, channels: 3, background: '#ccc' } }).png().toFile(join(dir, 'alta.png'));
    const doc = join(dir, 'x.documento.js'), out = join(dir, 'out');
    writeFileSync(doc, `module.exports = { modelo: 'relatorio', meta: { titulo: 'T' }, conteudo: (p) => [p.figura('alta.png', 'Alta')] };`);
    const r = spawnSync(process.execPath, [build], { encoding: 'utf8', env: { ...process.env, DOC: doc, OUT: out } });
    assert.equal(r.status, 0, r.stderr);
    const xml = await (await JSZip.loadAsync(readFileSync(join(out, 'documento.docx')))).file('word/document.xml').async('string');
    const [, cx, cy] = [...xml.matchAll(/<wp:extent cx="(\d+)" cy="(\d+)"/g)].at(-1);
    const util = (16838 - 140 * 15 - 64 * 15) / 15 * 9525; // altura útil da página A4 em EMU
    assert.ok(cy <= util, `altura ${cy} > ${util}`);
    assert.ok(Math.abs(cx / cy / 0.25 - 1) <= 0.01, `proporção ${cx / cy}`);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

const modelo = `modelo: 'relatorio', meta: { titulo: 'T' }`;
test('tabela sem cab', () => falha(`module.exports = { ${modelo}, conteudo: (p) => [p.tabela({ linhas: [] })] };`, 'tabela: cab é obrigatório'));
test('tabela com linha de tamanho errado', () => falha(
  `module.exports = { ${modelo}, conteudo: (p) => [p.tabela({ titulo: 'Valores', cab: ['A', 'B'], linhas: [['1', '2'], ['3']] })] };`,
  "tabela 'Valores': linha 2 tem 1 células; cab tem 2"));
test('sem conteudo ou conteudo que não é função', () => {
  falha(`module.exports = { ${modelo} };`, 'conteudo deve ser uma função (p) => [...]');
  falha(`module.exports = { ${modelo}, conteudo: [] };`, 'conteudo deve ser uma função (p) => [...]');
});
test('sem modelo', () => falha(`module.exports = { meta: { titulo: 'T' }, conteudo: () => [] };`, "modelo: 'relatorio' | 'artigo' | 'pop'"));

test('tituloCurto no cabeçalho do relatório e do POP', async () => {
  for (const m of ['relatorio', 'pop']) {
    const g = gera(`module.exports = { modelo: '${m}', meta: { titulo: 'Título muito longo para o cabeçalho', tituloCurto: 'Curto ABC' }, conteudo: (p) => [p.paragrafo('x')] };`);
    try {
      assert.equal(g.status, 0, g.stderr);
      const { txt } = await partes(g, /word\/header\d*\.xml$/);
      assert.ok(txt.includes('Curto ABC') && !txt.includes('muito longo'), m);
    } finally { limpa(g); }
  }
});

test('artigo sem revista: cabeçalho da 1ª página sem a referência corrente', async () => {
  const g = gera(`module.exports = { modelo: 'artigo', meta: { titulo: 'T', tituloCurto: 'Curto ABC', autores: [{ nome: 'A B', afiliacao: 'X' }] }, conteudo: (p) => [p.paragrafo('x')] };`);
  try {
    assert.equal(g.status, 0, g.stderr);
    const z = await JSZip.loadAsync(readFileSync(join(g.out, 'documento.docx')));
    const rels = await z.file('word/_rels/document.xml.rels').async('string');
    const doc = await z.file('word/document.xml').async('string');
    const first = doc.match(/<w:headerReference w:type="first" r:id="(\w+)"/)[1];
    const alvo = rels.match(new RegExp(`Id="${first}"[^>]*Target="([^"]+)"|Target="([^"]+)"[^>]*Id="${first}"`));
    const xml = await z.file('word/' + (alvo[1] || alvo[2])).async('string');
    assert.ok(!xml.includes('Curto ABC'), 'cabeçalho da 1ª página repete a referência');
  } finally { limpa(g); }
});

test('figura com EXIF de lado sai em retrato', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'lina-exif-'));
  try {
    await sharp({ create: { width: 400, height: 200, channels: 3, background: '#ccc' } }).withMetadata({ orientation: 6 }).jpeg().toFile(join(dir, 'l.jpg'));
    const doc = join(dir, 'x.documento.js'), out = join(dir, 'out');
    writeFileSync(doc, `module.exports = { modelo: 'relatorio', meta: { titulo: 'T' }, conteudo: (p) => [p.figura('l.jpg', 'Lado')] };`);
    const r = spawnSync(process.execPath, [build], { encoding: 'utf8', env: { ...process.env, DOC: doc, OUT: out } });
    assert.equal(r.status, 0, r.stderr);
    const z = await JSZip.loadAsync(readFileSync(join(out, 'documento.docx')));
    const xml = await z.file('word/document.xml').async('string');
    const [, cx, cy] = [...xml.matchAll(/<wp:extent cx="(\d+)" cy="(\d+)"/g)].at(-1);
    assert.ok(cy > cx && Math.abs(cx / cy / 0.5 - 1) <= 0.01, `extent ${cx}x${cy}`);
    const img = Object.keys(z.files).filter((n) => /^word\/media\//.test(n)).at(-1);
    const m = await sharp(await z.file(img).async('nodebuffer')).metadata();
    assert.ok(m.height > m.width, 'pixels girados');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('figura mais larga que a útil é limitada', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'lina-larga-'));
  try {
    await sharp({ create: { width: 800, height: 200, channels: 3, background: '#ccc' } }).png().toFile(join(dir, 'l.png'));
    const doc = join(dir, 'x.documento.js'), out = join(dir, 'out');
    writeFileSync(doc, `module.exports = { modelo: 'relatorio', meta: { titulo: 'T' }, conteudo: (p) => [p.figura('l.png', 'Larga', { largura: 2000 })] };`);
    const r = spawnSync(process.execPath, [build], { encoding: 'utf8', env: { ...process.env, DOC: doc, OUT: out } });
    assert.equal(r.status, 0, r.stderr);
    const xml = await (await JSZip.loadAsync(readFileSync(join(out, 'documento.docx')))).file('word/document.xml').async('string');
    const [, cx] = [...xml.matchAll(/<wp:extent cx="(\d+)" cy="(\d+)"/g)].at(-1);
    assert.ok(cx <= 642 * 9525, `largura ${cx}`);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('relatório do aluno: texto em 2 colunas, figura e tabela em seção de 1 coluna', async () => {
  const g = gera(`module.exports = { ${modelo}, conteudo: (p) => [
    p.secao('Um'), p.paragrafo('Texto.'),
    p.tabela({ titulo: 'Valores', cab: ['A', 'B'], linhas: [['1', '2']] }),
    p.paragrafo('Depois.'),
  ] };`);
  try {
    assert.equal(g.status, 0, g.stderr);
    const xml = await (await JSZip.loadAsync(readFileSync(join(g.out, 'documento.docx')))).file('word/document.xml').async('string');
    const cols = [...xml.matchAll(/<w:sectPr[\s\S]*?<\/w:sectPr>/g)].map((m) => /<w:cols [^>]*w:num="2"/.test(m[0]));
    // capa, texto, tabela, texto, equilíbrio
    assert.deepEqual(cols, [false, true, false, true, false]);
  } finally { limpa(g); }
});
