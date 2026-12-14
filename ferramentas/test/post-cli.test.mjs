import { test } from 'node:test';
process.env.LINA_SEM_AVISO = '1';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sharp } from '../_carregar.mjs';

const bin = fileURLToPath(new URL('../lina-design-system.mjs', import.meta.url));
const exemplo = fileURLToPath(new URL('../../exemplos/post-bolsas.js', import.meta.url));
const pasta = () => mkdtempSync(join(tmpdir(), 'lina-post ç-'));
const roda = (cwd, args) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd });
const inicia = (dir, nome = 'teste') => { assert.equal(roda(dir, ['iniciar', 'post', '--categoria', 'bolsas', nome]).status, 0); return join(dir, `${nome}.post.js`); };

test('iniciar post cria o arquivo e não sobrescreve', () => {
  const dir = pasta();
  inicia(dir);
  assert.ok(existsSync(join(dir, 'teste.post.js')));
  const r = roda(dir, ['iniciar', 'post', '--categoria', 'bolsas', 'teste']);
  assert.equal(r.status, 2); assert.match(r.stderr, /já existe/);
  const e = roda(dir, ['iniciar', 'post', '--categoria', 'eventos']);
  assert.equal(e.status, 2); assert.match(e.stderr, /categoria "eventos" ainda não existe; disponível: bolsas/);
});

test('post gera seis PNG, seis SVG, legenda e semente', async () => {
  const dir = pasta(), arq = inicia(dir);
  const r = roda(dir, ['post', 'teste.post.js', '--saida', 'out']);
  assert.equal(r.status, 0, r.stderr);
  const out = join(dir, 'out', 'teste-post');
  for (let i = 1; i <= 6; i++) {
    const n = String(i).padStart(2, '0'), m = await sharp()(join(out, `${n}.png`)).metadata();
    assert.deepEqual([m.width, m.height], [1080, 1350]); assert.match(readFileSync(join(out, `${n}.svg`), 'utf8'), /^<svg/);
  }
  const leg = readFileSync(join(out, 'legenda.txt'), 'utf8').split('\n');
  assert.match(leg[0], /Estão abertas/); assert.equal(leg[1], ''); assert.equal(leg[2], 'Texto alternativo');
  assert.equal(leg.filter((l) => /^(Capa|Sobre|Vagas|Cronograma|Inscrição|Fim)/.test(l)).length, 6);
  assert.match(leg.find((l) => l.startsWith('Capa')), /Editais nº 01 e 02\/2026\. Distrito de Inovação em Saúde da UFC\. Orientação: Lara Furtado e Daniel Cardoso\./);
  const s1 = readFileSync(join(out, 'semente.txt'), 'utf8'), a1 = readFileSync(join(out, '02.svg'), 'utf8');
  assert.match(s1, /^\d+\n?$/);
  assert.equal(roda(dir, ['post', 'teste.post.js', '--saida', 'out']).status, 0);
  assert.notEqual(readFileSync(join(out, 'semente.txt'), 'utf8'), s1);
  assert.notEqual(readFileSync(join(out, '02.svg'), 'utf8'), a1);
  writeFileSync(arq, readFileSync(arq, 'utf8').replace("categoria: 'bolsas',", "categoria: 'bolsas', semente: 42,"));
  roda(dir, ['post', 'teste.post.js', '--saida', 'out']);
  const b1 = readFileSync(join(out, '02.svg'), 'utf8');
  roda(dir, ['post', 'teste.post.js', '--saida', 'out']);
  assert.equal(readFileSync(join(out, '02.svg'), 'utf8'), b1);
  assert.equal(readFileSync(join(out, 'semente.txt'), 'utf8').trim(), '42');
});

test('post com campo faltando sai 2 e lista todos', () => {
  const dir = pasta(), arq = inicia(dir);
  writeFileSync(arq, readFileSync(arq, 'utf8').replace(/\n  sobre: .*/, '').replace(/\n  edital: .*/, ''));
  const r = roda(dir, ['post', arq]);
  assert.equal(r.status, 2); assert.match(r.stderr, /falta o campo "sobre"/); assert.match(r.stderr, /falta o campo "edital"/);
});

test('conferir aceita .post.js', () => {
  const dir = pasta(), arq = inicia(dir);
  const r = roda(dir, ['conferir', 'teste.post.js', '--saida', 'c']);
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.equal(readdirSync(join(dir, 'c')).filter((f) => /^p-[1-6]\.png$/.test(f)).length, 6);
  return sharp()(join(dir, 'c', 'p-1.png')).metadata().then((m) => assert.deepEqual([m.width, m.height], [540, 675]));
});

test('conferir: título que não cabe sai 1 com Problema', () => {
  const dir = pasta(), arq = inicia(dir);
  writeFileSync(arq, readFileSync(arq, 'utf8').replace("projeto: 'Distrito de Inovação em Saúde da UFC'", `projeto: '${'Palavra '.repeat(60)}'`));
  const r = roda(dir, ['conferir', arq]);
  assert.equal(r.status, 1); assert.match(r.stdout, /Problema: lâmina Capa: "projeto" não cabe/);
});

test('foto relativa ao arquivo, não à pasta atual', () => {
  const dir = pasta(), outra = pasta();
  mkdirSync(join(dir, 'img'));
  writeFileSync(join(dir, 'img', 'f.jpg'), readFileSync(fileURLToPath(new URL('../../exemplos/img/bolsas-capa.jpg', import.meta.url))));
  writeFileSync(join(dir, 'p.post.js'), readFileSync(exemplo, 'utf8').replace('img/bolsas-capa.jpg', 'img/f.jpg'));
  const r = roda(outra, ['post', join(dir, 'p.post.js'), '--saida', 'o']);
  assert.equal(r.status, 0, r.stderr);
});
