import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { distorcidas } from '../_aspecto.mjs';

const req = createRequire(new URL('../../templates/apresentacao/potx/package.json', import.meta.url));
const Pptx = req('pptxgenjs');
const sharp = req('sharp');
const dir = mkdtempSync(join(tmpdir(), 'aspecto-'));

async function deck(nome, w, h) {
  const png = join(dir, `${nome}.png`);
  await sharp({ create: { width: 200, height: 100, channels: 3, background: '#c00' } }).png().toFile(png);
  const p = new Pptx();
  p.addSlide().addImage({ path: png, x: 1, y: 1, w, h });
  const caminho = join(dir, `${nome}.pptx`);
  await p.writeFile({ fileName: caminho });
  return caminho;
}

test('imagem 2:1 em quadro 2:1', async () => {
  assert.deepEqual(await distorcidas(await deck('ok', 4, 2)), []);
});

test('imagem 2:1 esticada em quadro 1:1', async () => {
  const r = await distorcidas(await deck('ruim', 2, 2));
  assert.equal(r.length, 1);
  assert.match(r[0].parte, /^ppt\/slides\//);
});

// .docx: exemplo do relatório gerado com DOC= (pula se faltar dependência)
const build = fileURLToPath(new URL('../../templates/documento-a4/word/build.js', import.meta.url));
const logo = fileURLToPath(new URL('../../assets/logos-institutions/funcap/funcap-horizontal-cor.png', import.meta.url));
async function docx() {
  const doc = join(dir, 'x.documento.js'), out = join(dir, 'out');
  writeFileSync(doc, `module.exports = { modelo: 'relatorio', meta: { titulo: 'T' }, conteudo: (p) => [p.figura(${JSON.stringify(logo)}, 'Logo')] };`);
  const r = spawnSync(process.execPath, [build], { encoding: 'utf8', env: { ...process.env, DOC: doc, OUT: out } });
  assert.equal(r.status, 0, r.stderr);
  return join(out, 'documento.docx');
}
const pula = (() => { try { req('jszip'); req('sharp'); return false; } catch { return 'dependência ausente'; } })();

test('docx do relatório sem distorção', { skip: pula }, async () => {
  assert.deepEqual(await distorcidas(await docx()), []);
});

test('docx com cx dobrado: 1 distorcida', { skip: pula }, async () => {
  const JSZip = req('jszip');
  const arq = await docx();
  const z = await JSZip.loadAsync(readFileSync(arq));
  let xml = await z.file('word/document.xml').async('string');
  const ant = xml;
  const n = [...xml.matchAll(/<wp:extent cx="/g)].length;
  let i = 0;
  xml = xml.replace(/(<wp:extent cx=")(\d+)(" cy="\d+")/g, (_, a, cx, b) => `${a}${++i === n ? cx * 2 : cx}${b}`); // dobra cx só da última imagem
  assert.notEqual(xml, ant);
  z.file('word/document.xml', xml);
  const ruim = join(dir, 'ruim.docx');
  writeFileSync(ruim, await z.generateAsync({ type: 'nodebuffer' }));
  const r = await distorcidas(ruim);
  assert.equal(r.length, 1);
  assert.match(r[0].imagem, /^media\/.+\.png$/);
});

test('extensão desconhecida', async () => {
  await assert.rejects(distorcidas('x.txt'), /conferir aceita \.pptx, \.docx ou \.pdf/);
});
