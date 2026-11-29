import { test } from 'node:test';
process.env.LINA_SEM_AVISO = '1'; // nenhum teste consulta a rede nem grava o controle real
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { acharPrograma, acharSoffice } from '../_ambiente.mjs';

const bin = fileURLToPath(new URL('../lina-design-system.mjs', import.meta.url));
const raiz = fileURLToPath(new URL('../../', import.meta.url));
const skip = !acharSoffice() && !acharPrograma('wordcraft-cli') ? 'sem LibreOffice e sem wordcraft-cli' : false;
const TEMPO = { timeout: 600000 };

const novaPasta = () => mkdtempSync(join(tmpdir(), 'lina-pasta com espaço ç-'));
const roda = (cwd, args, env = process.env) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd, env });
const iniciar = (dir, nome = 'rel', modelo = 'relatorio') => {
  const r = roda(dir, ['iniciar', 'documento', nome, '--modelo', modelo]);
  assert.equal(r.status, 0, r.stderr);
  return join(dir, `${nome}.documento.js`);
};

test('relatório gera duas saídas', { skip, ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    iniciar(dir);
    const r = roda(dir, ['documento', 'rel.documento.js']);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /rel\.docx/);
    assert.match(r.stdout, /rel\.pdf/);
    assert.ok(existsSync(join(dir, 'rel.docx')));
    assert.equal(readFileSync(join(dir, 'rel.pdf')).subarray(0, 4).toString(), '%PDF');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('--saida grava em outra pasta e só nela', { skip, ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    iniciar(dir);
    const r = roda(dir, ['documento', 'rel.documento.js', '--saida', 'fora ç']);
    assert.equal(r.status, 0, r.stderr);
    assert.ok(existsSync(join(dir, 'fora ç', 'rel.docx')) && existsSync(join(dir, 'fora ç', 'rel.pdf')));
    assert.ok(!existsSync(join(dir, 'rel.docx')));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('figura com espaço e acento', { skip, ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    const arq = iniciar(dir);
    copyFileSync(join(raiz, 'assets/logos-institutions/funcap/funcap-horizontal-cor.png'), join(dir, 'foto ção.png'));
    const src = readFileSync(arq, 'utf8');
    const novo = src.replace(/const IMAGEM = '[^']*';/, "const IMAGEM = 'foto ção.png';");
    assert.notEqual(novo, src);
    writeFileSync(arq, novo);
    const r = roda(dir, ['documento', 'rel.documento.js']);
    assert.equal(r.status, 0, r.stderr);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('peça inexistente', { skip, ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    writeFileSync(join(dir, 'ruim.documento.js'), "module.exports = { modelo: 'relatorio', meta: { titulo: 'X' }, conteudo: (p) => [p.foo('a')] };\n");
    const r = roda(dir, ['documento', 'ruim.documento.js']);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /peça 'foo' não existe/);
    assert.doesNotMatch(r.stderr, /^\s+at /m);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('erro de código do aluno sai 2 sem pilha', { skip, ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    writeFileSync(join(dir, 'ruim.documento.js'), "module.exports = { modelo: 'relatorio', meta: { titulo: 'X' }, conteudo: (p) => [p.paragrafo(undefined.x)] };\n");
    let r = roda(dir, ['documento', 'ruim.documento.js']);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /^Erro: TypeError: .*\(ruim\.documento\.js, linha 1\)$/m);
    assert.doesNotMatch(r.stderr, /^\s+at /m);
    writeFileSync(join(dir, 'sint.documento.js'), 'module.exports = {;\n');
    r = roda(dir, ['documento', 'sint.documento.js']);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /^Erro: SyntaxError: .*\(sint\.documento\.js, linha 1\)$/m);
    assert.doesNotMatch(r.stderr, /^\s+at /m);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('--saida apontando para arquivo dá erro limpo', { skip, ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    iniciar(dir);
    writeFileSync(join(dir, 'arquivo'), 'x');
    const r = roda(dir, ['documento', 'rel.documento.js', '--saida', 'arquivo']);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /não consegui criar a pasta .*arquivo/);
    assert.doesNotMatch(r.stderr, /^\s+at /m);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('título longo: a capa do relatório cabe numa página', { skip, ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    writeFileSync(join(dir, 'longo.documento.js'), "module.exports = { modelo: 'relatorio', meta: { titulo: 'Modelagem da informação urbana para o planejamento territorial integrado de cidades médias do semiárido brasileiro', subtitulo: 'Pesquisa, ensino e extensão do Laboratório de Modelagem da Informação em três linhas de pesquisa e cinco projetos' }, conteudo: (p) => [p.paragrafo('Texto.')] };\n");
    const r = roda(dir, ['documento', 'longo.documento.js']);
    assert.equal(r.status, 0, r.stderr);
    // capa + 1 página de corpo
    assert.equal((readFileSync(join(dir, 'longo.pdf'), 'latin1').match(/\/Type\s*\/Page(?![s\w])/g) || []).length, 2);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('arquivo inexistente', () => {
  const dir = novaPasta();
  try {
    const r = roda(dir, ['documento', 'nada.documento.js']);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /nada\.documento\.js não existe.*iniciar documento/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('sem wordcraft-cli', { skip: !acharSoffice() && 'sem LibreOffice', ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    iniciar(dir);
    // PATH só com node e soffice: o PDF sai pelo LibreOffice.
    const PATH = [dirname(process.execPath), dirname(acharSoffice())].join(delimiter);
    assert.equal(acharPrograma('wordcraft-cli', { path: PATH }), null);
    const r = roda(dir, ['documento', 'rel.documento.js'], { ...process.env, PATH });
    assert.equal(r.status, 0, r.stderr);
    assert.ok(existsSync(join(dir, 'rel.pdf')));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('arquivo de destino travado', { skip: skip || (process.platform === 'win32' && 'Windows'), ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    iniciar(dir);
    // docx de destino é uma pasta: copyFileSync falha (EISDIR/EBUSY) como num arquivo aberto no Word.
    mkdirSync(join(dir, 'rel.docx'));
    const r = roda(dir, ['documento', 'rel.documento.js']);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /não consegui gravar .*rel\.docx.*feche-o/);
    assert.doesNotMatch(r.stderr, /^\s+at /m);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('artigo e pop', { skip, ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    for (const m of ['artigo', 'pop']) {
      iniciar(dir, m, m);
      const r = roda(dir, ['documento', `${m}.documento.js`]);
      assert.equal(r.status, 0, r.stderr);
      assert.ok(existsSync(join(dir, `${m}.docx`)) && existsSync(join(dir, `${m}.pdf`)), m);
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
