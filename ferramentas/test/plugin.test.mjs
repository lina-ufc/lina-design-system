import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const raiz = (p) => new URL(`../../${p}`, import.meta.url);
const json = (p) => JSON.parse(readFileSync(raiz(p), 'utf8'));
const NOME = 'lina-design-system';

test('plugin.json da raiz e de .claude-plugin são idênticos', () => {
  assert.deepEqual(json('plugin.json'), json('.claude-plugin/plugin.json'));
});

test('nome único no plugin e no marketplace', () => {
  const m = json('.claude-plugin/marketplace.json');
  assert.equal(json('plugin.json').name, NOME);
  assert.equal(json('.claude-plugin/plugin.json').name, NOME);
  assert.equal(m.name, NOME);
  assert.equal(m.plugins[0].name, NOME);
});

test('versão é semver e igual à primeira entrada do CHANGELOG', () => {
  const { version } = json('plugin.json');
  assert.match(version, /^\d+\.\d+\.\d+$/);
  const topo = readFileSync(raiz('CHANGELOG.md'), 'utf8').match(/^## (\d+\.\d+\.\d+)/m)[1];
  assert.equal(topo, version);
});

test('entrada do marketplace aponta para a raiz e não leva versão', () => {
  const [e] = json('.claude-plugin/marketplace.json').plugins;
  assert.equal(e.source, './');
  assert.equal('version' in e, false);
});
