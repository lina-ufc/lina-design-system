import { test } from 'node:test';
process.env.LINA_SEM_AVISO = '1'; // nenhum teste consulta a rede nem grava o controle real
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const bin = fileURLToPath(new URL('../lina-design-system.mjs', import.meta.url));
const run = (...args) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8' });
const json = () => { const r = run('componentes', '--formato', 'json'); assert.equal(r.status, 0, r.stderr); return JSON.parse(r.stdout); };

test('componentes --formato json: Nota tem o estilo Word, declaração e tabela têm comp', () => {
  const { componentes } = json();
  assert.match(componentes.find((c) => c.titulo === 'Nota').comoPedir.word, /LInA Nota/);
  for (const nome of ['declaracao', 'tabela']) assert.ok(componentes.some((c) => c.comp.includes(nome)), nome);
  const c = componentes.find((x) => x.titulo === 'Declaração');
  assert.ok(c.regra && c.faca.length && c.naoFaca.length && c.pagina.endsWith('1-declaracao.html'));
});

test('todo comp.* do gerador está em algum fragmento ou em semPagina', () => {
  const { componentes, semPagina } = json();
  const tmp = mkdtempSync(join(tmpdir(), 'lina-cat-'));
  const nomes = JSON.parse(spawnSync(process.execPath, ['-e', `
    process.env.CATALOGO = ${JSON.stringify(join(tmp, 'cat.json'))};
    require('child_process').execFileSync(process.execPath, ['build.js'], { cwd: ${JSON.stringify(fileURLToPath(new URL('../../templates/apresentacao/potx/', import.meta.url)))}, env: process.env });
    console.log(JSON.stringify(require(process.env.CATALOGO).componentes));
  `], { encoding: 'utf8' }).stdout);
  rmSync(tmp, { recursive: true, force: true });
  const cobertos = new Set([...componentes.flatMap((c) => c.comp), ...semPagina]);
  assert.deepEqual([...cobertos].sort(), [...nomes].sort());
  assert.ok(semPagina.includes('marcador'));
});

test('nenhum texto sai com tag ou entidade', () => {
  const { componentes } = json();
  const textos = componentes.flatMap((c) => [c.titulo, c.regra, ...c.faca, ...c.naoFaca, ...Object.values(c.comoPedir)]);
  for (const t of textos) assert.doesNotMatch(t, /[<>]|&[a-z#0-9]+;/i, t);
  assert.ok(textos.some((t) => t.includes('"2.6 Só título"')), 'aspas decodificadas');
});

test('componentes em texto: bloco por fragmento e linha Sem página', () => {
  const r = run('componentes');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Nota/);
  assert.match(r.stdout, /Sem página no site: .*marcador/);
});

test('componentes --formato inválido sai 2', () => {
  assert.equal(run('componentes', '--formato', 'xml').status, 2);
});
