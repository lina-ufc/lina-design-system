import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { instalacao, instalacaoJunta } from '../_ambiente.mjs';
import { ATUALIZAR } from '../_versao.mjs';

// Fragmento como texto, entidades decodificadas.
const html = readFileSync(fileURLToPath(new URL('../../capitulos/recursos/2-para-agentes.html', import.meta.url)), 'utf8');
const texto = html.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

test('linha do winget da spec', () => {
  assert.ok(texto.includes('winget install OpenJS.NodeJS.LTS Python.Python.3.13 TheDocumentFoundation.LibreOffice Git.Git'));
  assert.ok(texto.includes(instalacaoJunta(['node', 'python', 'libreoffice', 'git'])));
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
    '/plugin marketplace add https://github.com/lina-ufc/lina-design-system.git',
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

// 12.3: referência do comando e ferramentas do navegador.
const htmlFerr = readFileSync(fileURLToPath(new URL('../../capitulos/recursos/3-ferramentas.html', import.meta.url)), 'utf8');

test('12.3: dt de #comando são os subcomandos de --help', () => {
  const ajuda = execFileSync('node', [fileURLToPath(new URL('../lina-design-system.mjs', import.meta.url)), '--help'],
    { encoding: 'utf8', env: { ...process.env, LINA_SEM_AVISO: '1' } });
  const bloco = ajuda.split('Subcomandos:')[1].split('\n\n')[0];
  const nomes = [...bloco.matchAll(/^ +(\S+)$/gm)].map((m) => m[1]);
  assert.ok(nomes.length >= 11);
  const secao = htmlFerr.split('id="comando"')[1];
  assert.ok(secao, 'h3 id="comando"');
  const dts = [...secao.matchAll(/<dt><code[^>]*>([^<]+)<\/code><\/dt>/g)].map((m) => m[1]);
  assert.deepEqual([...dts].sort(), [...nomes].sort());
});

test('12.3: mantém as três ferramentas do navegador', () => {
  for (const f of ['gerador-de-padroes.html', 'filtro-de-pontilhado.html', 'editor-de-celulas.html'])
    assert.ok(htmlFerr.includes(f), f);
});

test('12.3: exemplos de textura e imagem com o comando novo', () => {
  assert.ok(htmlFerr.includes('lina-design-system textura --mode'));
  assert.ok(htmlFerr.includes('lina-design-system imagem foto.jpg --mode'));
});
