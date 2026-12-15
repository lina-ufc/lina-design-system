import { test, before } from 'node:test';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { sharp, load } from '../_carregar.mjs';
import { createRequire } from 'node:module';
import { medir, caber, esc, svgParaPng } from '../_post-texto.mjs';
import { validar, fmtData, dividirTitulo, capa, sobre, vagas, cronograma, inscricao } from '../_post-bolsas.mjs';
import { lamina, fim, rotulo, celula, icone, CORES } from '../_post-pecas.mjs';

const { LinaPalette } = load();

const EXEMPLO = createRequire(import.meta.url)('../../exemplos/post-bolsas.js');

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

const ok = () => structuredClone(EXEMPLO);
test('validar: completo passa', () => assert.deepEqual(validar(ok()), []));
test('validar: falta campo', () => { const f = ok(); delete f.sobre; delete f.edital;
  assert.deepEqual(validar(f), ['falta o campo "sobre"', 'falta o campo "edital"']); });
test('validar: areas e inscricao.url', () => { const f = ok(); delete f.niveis[0].areas; f.inscricao = { como: 'x' };
  assert.ok(validar(f).includes('falta "areas" no nível "Mestrado"'));
  assert.ok(validar(f).includes('falta o campo "inscricao.url"')); });
test('validar: limites', () => { const f = ok(); f.orientacao = ['a', 'b', 'c', 'd', 'e'];
  assert.ok(validar(f).includes('"orientacao" aceita de 1 a 4 nomes, veio 5')); });
test('validar: 5 níveis', () => { const f = ok(); f.niveis.push(f.niveis[0], f.niveis[0], f.niveis[0]);
  assert.ok(validar(f).includes('"niveis" aceita de 1 a 4 níveis, veio 5')); });
test('validar: data inválida', () => { const f = ok(); f.datas[0][1] = '2026-13-01';
  assert.ok(validar(f).includes('data "2026-13-01" em "datas" não é AAAA-MM-DD válida')); });
test('validar: data sem início', () => { const f = ok(); f.datas = [['Resultado']];
  assert.deepEqual(validar(f), ['falta data de início em "Resultado"']); });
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

test('lamina: tamanho, tag e rodapé', () => {
  const s = lamina({ corpo: '', semente: 7 });
  assert.match(s, /viewBox="0 0 1080 1350"/);
  assert.match(s, />#BOLSAS</);
  assert.match(s, /data-seta/);
  assert.equal(s, lamina({ corpo: '', semente: 7 })); // mesma semente, mesmo desenho
  assert.notEqual(s, lamina({ corpo: '', semente: 8 }));
});
test('fim: quatro ícones e logo completo, sem seta', () => { const s = fim(1);
  assert.equal((s.match(/data-icone=/g) || []).length, 4); assert.doesNotMatch(s, /data-seta/); });
test('pares de cor de Bolsas são permitidos e AA', () => {
  const nome = (hex) => Object.keys(LinaPalette.COLORS).find((k) => LinaPalette.COLORS[k] === hex);
  for (const [a, b] of [[CORES.texto, CORES.fundo], [CORES.dest, CORES.fundo], [CORES.tinta, CORES.dest]])
    assert.ok(LinaPalette.check([nome(b), nome(a)]).ok && LinaPalette.contrast(a, b) >= 4.5, `${nome(a)} sobre ${nome(b)}`);
});
test('PNG da lâmina vazia sai em 1080 × 1350', async () => {
  const m = await sharp()(await svgParaPng(lamina({ corpo: '', semente: 1 }))).metadata();
  assert.deepEqual([m.width, m.height], [1080, 1350]);
});
test('celula e rotulo', () => {
  assert.deepEqual(celula(1, 2), [120, 280]);
  const r = rotulo({ x: 0, y: 0, txt: 'P&D Eclética', icone: 'users', cor: '#fff' });
  assert.match(r.svg, /P&amp;D Eclética/); assert.match(r.svg, /data-icone="users"/); assert.ok(r.altura > 0);
});

test('rodapé: só LINA por padrão; com instituicoes, 4 imagens e fio com gap de 28', () => {
  const imgs = (s) => [...s.matchAll(/<image [^>]*x="([\d.]+)"[^>]*width="([\d.]+)"/g)].map((m) => [+m[1], +m[2]]);
  assert.equal(imgs(lamina({ corpo: '', semente: 1 })).length, 1); assert.equal(imgs(fim(1)).length, 1);
  assert.doesNotMatch(lamina({ corpo: '', semente: 1 }), /<rect x="[\d.]+" y="1198"/);
  const a = imgs(lamina({ corpo: '', semente: 1, instituicoes: true })), b = imgs(fim(1, { instituicoes: true }));
  assert.equal(a.length, 4); assert.equal(b.length, 4);
  assert.ok(b[0][1] > 2 * a[0][1], 'Fim usa a LINA horizontal');
  for (const i of [a, b]) assert.ok(Math.abs(i[1][0] - (i[0][0] + i[0][1] + 58)) < 0.01, 'LINA + 28 + fio 2 + 28');
});
test('fim sem instituições usa a LINA horizontal', () => {
  const l = [...fim(1).matchAll(/<image [^>]*width="([\d.]+)"/g)].map((m) => +m[1]), c = [...lamina({ corpo: '', semente: 1 }).matchAll(/<image [^>]*width="([\d.]+)"/g)].map((m) => +m[1]);
  assert.ok(l[0] > 2 * c[0]);
});
test('ícone inexistente: erro em português', () =>
  assert.throws(() => icone('nao-existe', 0, 0, 10, '#000'), /ícone "nao-existe" não existe/));

// Foto de teste: gradiente 1600 × 1000 criado na hora.
let FOTO;
before(async () => {
  const w = 1600, h = 1000, d = Buffer.alloc(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d.fill((x + y) % 256, (y * w + x) * 3, (y * w + x) * 3 + 3);
  FOTO = join(mkdtempSync(join(tmpdir(), 'lina-foto-')), 'teste.png');
  await sharp()(d, { raw: { width: w, height: h, channels: 3 } }).png().toFile(FOTO);
});
test('capa: título desce a escala; orientação em linhas de 50 px', async () => {
  const s = await capa({ ...EXEMPLO, foto: FOTO });
  assert.match(s, /font-size="116"[^>]*>[^<]*<tspan[^>]*>Distrito/);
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
test('capa: P&D escapado e PNG sai', async () => {
  const s = await capa({ ...EXEMPLO, foto: FOTO, projeto: 'P&D em Saúde' });
  assert.match(s, /P&amp;D/);
  const m = await sharp()(await svgParaPng(s)).metadata();
  assert.deepEqual([m.width, m.height], [1080, 1350]);
});

test('vagas: "por mês" só em reais', () => {
  const f = { ...EXEMPLO, niveis: [{ nivel: 'Graduação', vagas: '2 vagas', valor: 'sem bolsa', areas: 'Design' }] };
  assert.doesNotMatch(vagas(f, 1), /por mês/);
  assert.match(vagas(EXEMPLO, 1), /por mês/);
});
test('vagas: 3 e 4 níveis em grade, cada nível no SVG', () => {
  const n = EXEMPLO.niveis, extra = { nivel: 'Doutorado', vagas: '1 vaga', valor: 'R$ 3.100', areas: 'Design' };
  for (const ns of [[extra, ...n], [extra, ...n, { ...extra, nivel: 'Especialização', valor: 'sem bolsa' }]]) {
    const s = vagas({ ...EXEMPLO, niveis: ns }, 1);
    for (const x of ns) assert.match(s, new RegExp(x.nivel));
    assert.equal((s.match(/data-icone="books"/g) || []).length, ns.length);
  }
});
test('vagas: nenhum bloco com destaque de cor, em 1 a 4 níveis', () => {
  const n = EXEMPLO.niveis, extra = { nivel: 'Doutorado', vagas: '1 vaga', valor: 'R$ 3.100', areas: 'Design' };
  for (const ns of [[extra], n, [extra, ...n], [extra, ...n, extra]]) {
    const s = vagas({ ...EXEMPLO, niveis: ns }, 1);
    assert.doesNotMatch(s, new RegExp(`<rect[^>]*rx="10" fill="${CORES.dest}"`));
    assert.equal((s.match(/<rect[^>]*stroke="/g) || []).length, ns.length); // todos só com contorno
    assert.doesNotMatch(s, new RegExp(CORES.tinta));
  }
});
test('vagas: nível e "por mês" largos demais são erro', () => {
  const n = EXEMPLO.niveis[0];
  assert.throws(() => vagas({ ...EXEMPLO, niveis: [{ ...n, nivel: 'Especialização '.repeat(4) }] }, 1), /lâmina Vagas: "nivel" não cabe/);
  assert.throws(() => vagas({ ...EXEMPLO, niveis: [{ ...n, nivel: 'Especialização '.repeat(4) }, n, n] }, 1), /lâmina Vagas: "nivel" não cabe/);
  assert.throws(() => vagas({ ...EXEMPLO, niveis: [{ ...n, valor: 'R$ 99.999.999' }] }, 1), /lâmina Vagas: "valor" não cabe/);
});
test('vagas: área impossível de caber é erro', () => {
  const f = { ...EXEMPLO, niveis: [...EXEMPLO.niveis, EXEMPLO.niveis[0], { ...EXEMPLO.niveis[0], areas: 'palavra '.repeat(40) }] };
  assert.throws(() => vagas(f, 1), /lâmina Vagas: "areas" não cabe nem em 35 px/);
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
  assert.equal((sem.match(/links na bio/g) || []).length, 1);
});
test('inscrição: 4 passos com 3 documentos cabem; 6 documentos com contato é erro', () => {
  assert.doesNotThrow(() => inscricao({ ...EXEMPLO, contato: 'lina@ufc.br' }, 1));
  const f = { ...EXEMPLO, contato: 'lina@ufc.br', documentos: ['a', 'b', 'c', 'd', 'e', 'f'] };
  assert.throws(() => inscricao(f, 1), /lâmina Inscrição: "documentos" não cabe nem em 35 px/);
});
test('sobre: palavra larga demais nomeia sobre; vagas largas nomeiam vagas', () => {
  assert.throws(() => sobre({ ...EXEMPLO, sobre: 'x'.repeat(200), requisitos: undefined }), /lâmina Sobre: "sobre" não cabe nem em 35 px/);
  const n = EXEMPLO.niveis, f = { ...EXEMPLO, niveis: [{ ...n[0], vagas: '99999 vagas' }, n[1], n[0]] };
  assert.throws(() => vagas(f, 1), /lâmina Vagas: "vagas" não cabe/);
});
test('sobre: requisitos que estouram são nomeados', () => {
  assert.throws(() => sobre({ ...EXEMPLO, requisitos: Array(30).fill('requisito longo de teste') }, 1), /"requisitos" não cabe/);
});
test('inscrição: endereço longo demais é erro', () => {
  assert.throws(() => inscricao({ ...EXEMPLO, edital: 'x'.repeat(120) }, 1), /lâmina Inscrição: "edital" não cabe nem em 35 px/);
});
test('sobre: texto longo desce até 35 e depois é erro', () => {
  assert.throws(() => sobre({ ...EXEMPLO, sobre: 'palavra '.repeat(400) }, 1), /lâmina Sobre: "sobre" não cabe nem em 35 px/);
});

test('capa: chamada larga demais é erro', async () => {
  await assert.rejects(capa({ ...EXEMPLO, foto: FOTO, chamada: 'Editais nº 01 e 02/2026 do programa de bolsas do Distrito de Inovação' }), /lâmina Capa: "chamada" não cabe nem em 35 px/);
});
test('inscrição: "como" largo demais é erro', () => {
  assert.throws(() => inscricao({ ...EXEMPLO, inscricao: { como: 'Inscreva-se pelo formulário online do Distrito de Inovação', url: 'x.br' } }, 1), /lâmina Inscrição: "inscricao.como" não cabe nem em 35 px/);
});
test('validar: tipos errados viram mensagens em português', () => {
  const f = ok(); delete f.niveis[0].nivel; assert.ok(validar(f).includes('falta "nivel" no nível 1'));
  const g = ok(); g.niveis[0].vagas = 2; assert.ok(validar(g).includes('"vagas" no nível "Mestrado" deve ser texto entre aspas'));
  const h = ok(); h.orientacao = 'Lara'; assert.ok(validar(h).includes('"orientacao" deve ser uma lista, como [...]'));
  const i = ok(); i.niveis = [null]; assert.ok(validar(i).includes('o nível 1 de "niveis" está vazio'));
  const j = ok(); j.documentos = 'x'; j.datas = ['11 dez']; assert.ok(validar(j).includes('"documentos" deve ser uma lista, como [...]'));
});
test('lâminas com instituicoes: true levam as quatro logos', async () => {
  const f = { ...EXEMPLO, foto: FOTO, instituicoes: true };
  const n = (s) => (s.match(/<image /g) || []).length;
  for (const s of [await capa(f), sobre(f, 1), vagas(f, 1), cronograma(f, 1), inscricao(f, 1)]) assert.equal(n(s), 4);
  for (const s of [await capa({ ...f, instituicoes: undefined }), sobre(EXEMPLO, 1)]) assert.equal(n(s), 1);
});
test('fonts.conf desatualizado é regravado', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lina-conf-')), conf = join(dir, 'lina-post-fonts.conf');
  writeFileSync(conf, 'velho');
  const url = fileURLToPath(new URL('../_post-texto.mjs', import.meta.url));
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', `import { svgParaPng } from ${JSON.stringify(url)}; await svgParaPng('<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"/>');`], { env: { ...process.env, TMPDIR: dir }, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(readFileSync(conf, 'utf8'), /<dir>.*assets\/fonts<\/dir>/);
});
