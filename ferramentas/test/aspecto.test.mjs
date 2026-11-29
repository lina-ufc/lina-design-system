import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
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
