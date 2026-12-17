import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../../downloads/instagram-variantes.mjs', import.meta.url));
const ppgaud = ['vertical-branco', 'horizontal-cinza'].map((n) =>
  readFileSync(new URL(`../../assets/logos-institutions/ppgaud/ppgaud-${n}.svg`, import.meta.url)).toString('base64'));

test('variantes: 18 SVG, variantes.json e logos do PPGAU+D em PNG', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lina-variantes-'));
  const r = spawnSync(process.execPath, [script, dir], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const lista = JSON.parse(readFileSync(join(dir, 'variantes.json'), 'utf8'));
  assert.equal(lista.length, 18);
  assert.equal(new Set(lista.map((v) => v.nome)).size, 18);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((l) => lista.filter((v) => v.linha === l).map((v) => v.coluna)),
    [5, 2, 4, 2, 2, 2, 1].map((n) => [...Array(n).keys()]));
  assert.deepEqual(readdirSync(dir).filter((f) => f.endsWith('.svg')).sort(), lista.map((v) => `${v.nome}.svg`).sort());
  const ler = (n) => readFileSync(join(dir, `${n}.svg`), 'utf8');
  for (const { nome } of lista) {
    const s = ler(nome);
    assert.match(s, /^<svg [^>]*viewBox="0 0 1080 1350"/, nome);
    for (const b of ppgaud) assert.ok(!s.includes(b), `${nome}: ppgaud ainda em SVG`);
  }
  const conta = (n, re) => (ler(n).match(re) || []).length;
  assert.equal(conta('03-vagas-4-niveis', /data-icone="graduation-cap"/g), 4);
  assert.equal(conta('06-fim-instituicoes', /<image /g), 4);
  assert.equal(conta('06-fim-lina', /<image /g), 1);
  assert.equal(conta('06-fim-instituicoes', /href="data:image\/png[^>]*height="60"\/>/g), 1); // só o PPGAU+D perde o filtro
});
