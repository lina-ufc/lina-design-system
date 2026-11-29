import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { instalacao } from '../_ambiente.mjs';
import { ATUALIZAR } from '../_versao.mjs';

// Fragmento como texto, entidades decodificadas.
const html = readFileSync(fileURLToPath(new URL('../../capitulos/recursos/2-para-agentes.html', import.meta.url)), 'utf8');
const texto = html.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

test('linha do winget da spec', () => {
  assert.ok(texto.includes('winget install OpenJS.NodeJS.LTS Python.Python.3.13 TheDocumentFoundation.LibreOffice Git.Git'));
});

test('pacotes de macOS e Linux vêm de instalacao()', () => {
  for (const p of ['node', 'python', 'libreoffice', 'git'])
    for (const so of ['darwin', 'linux']) {
      const pacote = instalacao(p, so).split(' ').pop();
      assert.ok(texto.includes(pacote), `${p}/${so}: ${pacote}`);
    }
});

test('comandos de atualização de ATUALIZAR', () => {
  for (const [agente, cmds] of Object.entries(ATUALIZAR))
    for (const c of cmds) assert.ok(texto.includes(c), `${agente}: ${c}`);
});

test('comandos de instalação por agente', () => {
  for (const c of [
    '/plugin marketplace add lina-ufc/lina-design-system',
    '/plugin install lina-design-system@lina-design-system',
    'codex plugin marketplace add lina-ufc/lina-design-system',
    'codex plugin add lina-design-system@lina-design-system',
    'agy plugin install https://github.com/lina-ufc/lina-design-system',
    'git clone https://github.com/lina-ufc/lina-design-system',
    'brew install node python git',
    'brew install --cask libreoffice',
    'sudo apt install nodejs npm python3 libreoffice git',
    'lina-design-system ambiente',
  ]) assert.ok(texto.includes(c), c);
});

test('h3 com id, na ordem', () => {
  const ids = [...html.matchAll(/<h3 id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids, ['instalar', 'usar', 'atualizar', 'para-o-agente']);
});

test('comandos da equipe ficam fora', () => {
  assert.ok(!texto.includes('make.sh'));
  assert.ok(!texto.includes('ferramentas/textura.mjs'));
});
