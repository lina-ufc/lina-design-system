import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acharPrograma, acharSoffice, acharPython, instalacao, instalacaoJunta } from '../_ambiente.mjs';

test('acharPrograma acha node no PATH', () => {
  assert.notEqual(acharPrograma('node'), null);
});

test('acharPrograma sem PATH nem locais é null', () => {
  assert.equal(acharPrograma('node', { path: '', locais: [] }), null);
});

test('acharPrograma usa o primeiro local que existe', () => {
  assert.equal(acharPrograma('x', { path: '', locais: ['/nao/existe', process.execPath] }), process.execPath);
});

test('acharSoffice sem PATH nem locais é null', () => {
  assert.equal(acharSoffice({ path: '', locais: [] }), null);
});

test('acharPython sem PATH é null', () => {
  assert.equal(acharPython({ path: '' }), null);
});

test('instalacao por plataforma', () => {
  assert.match(instalacao('libreoffice', 'win32'), /winget install TheDocumentFoundation\.LibreOffice/);
  assert.equal(instalacao('libreoffice', 'darwin'), 'brew install --cask libreoffice');
  assert.equal(instalacao('python', 'linux'), 'sudo apt install python3');
});

test('instalacaoJunta: linha única do winget', () => {
  assert.equal(instalacaoJunta(['node', 'python', 'libreoffice', 'git']),
    'winget install OpenJS.NodeJS.LTS Python.Python.3.13 TheDocumentFoundation.LibreOffice Git.Git');
});
