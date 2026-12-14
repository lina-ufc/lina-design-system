import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sharp } from '../_carregar.mjs';
import { medir, caber, esc, svgParaPng } from '../_post-texto.mjs';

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
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="200"><text x="0" y="150" font-family="Outfit" font-weight="800" font-size="100">WWWW</text></svg>';
  const { data, info } = await sharp()(await svgParaPng(svg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let min = info.width, max = -1;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++)
    if (data[(y * info.width + x) * 4 + 3] > 0) { if (x < min) min = x; if (x > max) max = x; }
  const tinta = max - min + 1, m = medir('WWWW', 100, 800);
  assert.ok(Math.abs(tinta - m) / m < 0.05, `tinta ${tinta} vs medir ${m}`);
});
