import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acharPrograma, acharSoffice, acharPython, instalacao, instalacaoJunta, rodar, argumentoCmd } from '../_ambiente.mjs';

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

test('acharPrograma no win32 ignora o script sem extensão', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lina-'));
  const antes = process.env.PATHEXT;
  try {
    process.env.PATHEXT = '.EXE;.cmd';
    writeFileSync(join(dir, 'npm'), '#!/bin/sh');
    assert.equal(acharPrograma('npm', { path: dir, plataforma: 'win32' }), null);
    writeFileSync(join(dir, 'npm.cmd'), '');
    assert.equal(acharPrograma('npm', { path: dir, plataforma: 'win32' }), join(dir, 'npm.cmd'));
  } finally {
    if (antes === undefined) delete process.env.PATHEXT; else process.env.PATHEXT = antes;
    rmSync(dir, { recursive: true, force: true });
  }
});

test('rodar mostra o erro de programa inexistente', () => {
  assert.match(rodar('/nao/existe/xyz', []).stderr, /ENOENT/);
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

test('argumentoCmd só põe aspas quando precisa', () => {
  assert.equal(argumentoCmd('a'), 'a');
  assert.equal(argumentoCmd('pasta ç/aula final.pptx'), '"pasta ç/aula final.pptx"');
  assert.equal(argumentoCmd('a&b'), '"a&b"');
  assert.equal(argumentoCmd('relatorio,final.docx'), '"relatorio,final.docx"');
});
