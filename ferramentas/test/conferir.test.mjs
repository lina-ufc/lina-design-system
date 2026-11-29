import { test } from 'node:test';
process.env.LINA_SEM_AVISO = '1'; // nenhum teste consulta a rede nem grava o controle real
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { acharPrograma, acharPython, acharSoffice } from '../_ambiente.mjs';

const JSZip = createRequire(new URL('../../templates/apresentacao/potx/package.json', import.meta.url))('jszip');
const bin = fileURLToPath(new URL('../lina-design-system.mjs', import.meta.url));
const TEMPO = { timeout: 600000 };
const pdftoppm = acharPrograma('pdftoppm');
const wordcraft = acharPrograma('wordcraft-cli');
const soffice = acharSoffice();
const skipDeck = !soffice || !acharPython() || !pdftoppm ? 'sem LibreOffice, Python 3 ou pdftoppm' : false;
const skipDoc = (!soffice && !wordcraft) || !pdftoppm ? 'sem conversor de documento ou pdftoppm' : false;

const novaPasta = () => mkdtempSync(join(tmpdir(), 'lina-pasta com espaço ç-'));
const roda = (cwd, args, env = process.env) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd, env });
const pngs = (r) => r.stdout.split('\n').filter((l) => l.endsWith('.png'));
const documento = (dir) => {
  assert.equal(roda(dir, ['iniciar', 'documento', 'rel', '--modelo', 'relatorio']).status, 0);
  const r = roda(dir, ['documento', 'rel.documento.js']);
  assert.equal(r.status, 0, r.stderr);
};

test('pptx: PNG fora da pasta do aluno', { skip: skipDeck, ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    assert.equal(roda(dir, ['iniciar', 'deck', 'apresentação final']).status, 0);
    assert.equal(roda(dir, ['deck', 'apresentação final.deck.js']).status, 0);
    const antes = readdirSync(dir).sort();
    const r = roda(dir, ['conferir', 'apresentação final.pptx']);
    assert.equal(r.status, 0, r.stderr);
    assert.ok(pngs(r).length >= 1);
    for (const p of pngs(r)) assert.ok(existsSync(p), p);
    assert.deepEqual(readdirSync(dir).sort(), antes);
    for (const p of pngs(r)) rmSync(dirname(p), { recursive: true, force: true });
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('docx: PNG', { skip: skipDoc, ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    documento(dir);
    const r = roda(dir, ['conferir', 'rel.docx', '--saida', 'png ç']);
    assert.equal(r.status, 0, r.stderr);
    assert.ok(pngs(r).length >= 1);
    for (const p of pngs(r)) assert.ok(existsSync(p), p);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('pdf: PNG', { skip: skipDoc, ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    documento(dir);
    const r = roda(dir, ['conferir', 'rel.pdf', '--saida', 'png']);
    assert.equal(r.status, 0, r.stderr);
    assert.ok(pngs(r).length >= 1);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('docx distorcido sai 1', { skip: skipDoc, ...TEMPO }, async () => {
  const dir = novaPasta();
  try {
    documento(dir);
    const z = await JSZip.loadAsync(readFileSync(join(dir, 'rel.docx')));
    let xml = await z.file('word/document.xml').async('string');
    const n = [...xml.matchAll(/<wp:extent cx="/g)].length;
    let i = 0;
    xml = xml.replace(/(<wp:extent cx=")(\d+)(" cy="\d+")/g, (_, a, cx, b) => `${a}${++i === n ? cx * 2 : cx}${b}`);
    z.file('word/document.xml', xml);
    writeFileSync(join(dir, 'ruim.docx'), await z.generateAsync({ type: 'nodebuffer' }));
    const r = roda(dir, ['conferir', 'ruim.docx']);
    assert.equal(r.status, 1, r.stderr);
    assert.match(r.stdout, /Problema: imagem distorcida: media\//);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('sem render: aviso e sai 0', (t) => {
  // PATH isolado: pasta só com o node (symlink), sem pdftoppm mesmo que ele viva ao lado do node.
  const bin = mkdtempSync(join(tmpdir(), 'lina-path-'));
  const dir = novaPasta();
  try {
    try { symlinkSync(process.execPath, join(bin, basename(process.execPath))); }
    catch { return t.skip('sem permissão para symlink'); }
    const env = { ...process.env, PATH: bin };
    assert.equal(acharPrograma('pdftoppm', { path: bin }), null);
    writeFileSync(join(dir, 'x.pdf'), '%PDF-1.4\n');
    const r = roda(dir, ['conferir', 'x.pdf'], env);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout + r.stderr, /páginas não renderizadas/);
  } finally { rmSync(dir, { recursive: true, force: true }); rmSync(bin, { recursive: true, force: true }); }
});

test('extensão e arquivo inexistente: sai 2 sem pilha', () => {
  const dir = novaPasta();
  try {
    writeFileSync(join(dir, 'x.txt'), 'oi');
    let r = roda(dir, ['conferir', 'x.txt']);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /\.pptx, \.docx ou \.pdf/);
    assert.doesNotMatch(r.stderr, /\bat \w/);
    r = roda(dir, ['conferir', 'nao-existe.pdf']);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /^Erro: /);
    assert.doesNotMatch(r.stderr, /\bat \w/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
