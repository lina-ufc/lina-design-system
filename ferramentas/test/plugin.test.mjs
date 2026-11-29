import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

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

const SKILL = 'skills/lina-design-system/SKILL.md';

test('SKILL.md saiu da raiz e a skill tem o nome do plugin', () => {
  assert.equal(existsSync(raiz('SKILL.md')), false);
  const fm = readFileSync(raiz(SKILL), 'utf8').match(/^---\n([\s\S]*?)\n---/)[1];
  assert.match(fm, /^name: lina-design-system$/m);
});

test('caminhos citados entre crases em SKILL.md e AGENTS.md estão versionados', () => {
  // git ls-files, não disco: gerados e ignorados (/*.html) não vão no plugin instalado.
  const versionados = execFileSync('git', ['ls-files'], { cwd: raiz(''), encoding: 'utf8' }).split('\n');
  const existe = (c) => versionados.some((f) => f === c || f.startsWith(`${c}/`));
  const ehCaminho = (t) => !/[\s*<$]/.test(t)
    && (/^[\w.-]+(\/[\w.@-]+)+$/.test(t) || /\.(md|js|mjs|html|json|css|py)$/.test(t));
  const quebrados = [];
  for (const arq of [SKILL, 'AGENTS.md']) {
    const texto = readFileSync(raiz(arq), 'utf8').replace(/```[\s\S]*?```/g, '');
    for (const [, t] of texto.matchAll(/`([^`\n]+)`/g)) {
      if (ehCaminho(t) && !existe(t.split('#')[0])) quebrados.push(`${arq}: ${t}`);
    }
  }
  assert.deepEqual(quebrados, []);
});

test('AGENTS.md cita comando, CLAUDE.md e recursos.html', () => {
  const t = readFileSync(raiz('AGENTS.md'), 'utf8');
  for (const s of ['lina-design-system.mjs', 'CLAUDE.md', 'recursos.html']) assert.ok(t.includes(s), s);
  assert.ok(t.split('\n').length <= 60);
});

test('README, AGENTS.md, SKILL.md e llms.txt apontam para a página; sem instalação repetida', () => {
  const URL_PAGINA = 'https://lina-ufc.github.io/lina-design-system/recursos.html#s-para-agentes';
  for (const arq of ['README.md', 'AGENTS.md', SKILL]) {
    const t = readFileSync(raiz(arq), 'utf8');
    assert.ok(t.includes(URL_PAGINA), `${arq} sem URL`);
    assert.doesNotMatch(t, /\/plugin install|agy plugin install/, `${arq} repete instalação`);
  }
  assert.ok(readFileSync(raiz('sistema.py'), 'utf8')
    .includes('- [Instalar e usar o plugin lina-design-system]({BASE}recursos.html#s-para-agentes): instruções para o aluno e para o agente.'));
});
