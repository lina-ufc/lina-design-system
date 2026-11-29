import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const bin = fileURLToPath(new URL('../lina-design-system.mjs', import.meta.url));
const run = (...args) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8' });

test('sem argumentos mostra a ajuda', () => {
  const r = run();
  assert.equal(r.status, 0);
  assert.match(r.stdout, /iniciar deck/);
});

test('--help mostra a ajuda', () => {
  assert.match(run('--help').stdout, /ambiente/);
});

test('subcomando desconhecido sai 2', () => {
  const r = run('xyz');
  assert.equal(r.status, 2);
  assert.match(r.stderr, /não existe/);
});

test('nome do protótipo sai 2', () => {
  const r = run('constructor');
  assert.equal(r.status, 2);
  assert.match(r.stderr, /não existe/);
});

test('ambiente lista Node e sai 0 ou 2', () => {
  const r = run('ambiente');
  assert.ok([0, 2].includes(r.status));
  assert.match(r.stdout, /Node/);
});

test('ambiente --help sai 0', () => {
  const r = run('ambiente', '--help');
  assert.equal(r.status, 0);
  assert.match(r.stdout, /ambiente/);
});
