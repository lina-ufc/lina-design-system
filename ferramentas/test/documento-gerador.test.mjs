import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const JSZip = createRequire(new URL('../../templates/apresentacao/potx/package.json', import.meta.url))('jszip');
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
