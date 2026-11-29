import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { diferencas } from '../_ooxml.mjs';

const JSZip = createRequire(new URL('../../templates/apresentacao/potx/package.json', import.meta.url))('jszip');
const dir = mkdtempSync(join(tmpdir(), 'ooxml-'));

async function zip(nome, partes) {
  const z = new JSZip();
  for (const [k, v] of Object.entries(partes)) z.file(k, v);
  const caminho = join(dir, nome);
  writeFileSync(caminho, await z.generateAsync({ type: 'nodebuffer' }));
  return caminho;
}

test('iguais menos core.xml', async () => {
  const a = await zip('a1.pptx', { 'ppt/slides/slide1.xml': '<a/>', 'docProps/core.xml': '<t>1</t>' });
  const b = await zip('b1.pptx', { 'ppt/slides/slide1.xml': '<a/>', 'docProps/core.xml': '<t>2</t>' });
  assert.deepEqual(await diferencas(a, b), []);
});

test('slide1.xml diferente', async () => {
  const a = await zip('a2.pptx', { 'ppt/slides/slide1.xml': '<a/>', 'ppt/slides/slide2.xml': '<c/>' });
  const b = await zip('b2.pptx', { 'ppt/slides/slide1.xml': '<b/>', 'ppt/slides/slide2.xml': '<c/>' });
  assert.deepEqual(await diferencas(a, b), ['ppt/slides/slide1.xml']);
});

test('parte só em b', async () => {
  const a = await zip('a3.pptx', { 'ppt/slides/slide1.xml': '<a/>' });
  const b = await zip('b3.pptx', { 'ppt/slides/slide1.xml': '<a/>', 'ppt/x.xml': '<x/>' });
  assert.deepEqual(await diferencas(a, b), ['ppt/x.xml']);
});
