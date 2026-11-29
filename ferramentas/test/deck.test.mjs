import { test } from 'node:test';
process.env.LINA_SEM_AVISO = '1'; // nenhum teste consulta a rede nem grava o controle real
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { acharPython, acharSoffice } from '../_ambiente.mjs';
import { distorcidas } from '../_aspecto.mjs';

const JSZip = createRequire(new URL('../../templates/apresentacao/potx/package.json', import.meta.url))('jszip');
const bin = fileURLToPath(new URL('../lina-design-system.mjs', import.meta.url));
const raiz = fileURLToPath(new URL('../../', import.meta.url));
const skip = !acharSoffice() || !acharPython() ? 'sem LibreOffice ou Python 3' : false;
const TEMPO = { timeout: 600000 };

const novaPasta = () => mkdtempSync(join(tmpdir(), 'lina-pasta com espaço ç-'));
const roda = (cwd, args, env = process.env) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd, env });
const iniciar = (dir, nome = 'aula') => {
  const r = roda(dir, ['iniciar', 'deck', nome]);
  assert.equal(r.status, 0, r.stderr);
  return join(dir, `${nome}.deck.js`);
};

test('deck mínimo gera três saídas', { skip, ...TEMPO }, async () => {
  const dir = novaPasta();
  try {
    iniciar(dir);
    const r = roda(dir, ['deck', 'aula.deck.js']);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /aula\.pptx/);
    assert.match(r.stdout, /aula\.pdf/);
    assert.match(r.stdout, /aula-html/);
    const z = await JSZip.loadAsync(readFileSync(join(dir, 'aula.pptx')));
    assert.equal(Object.keys(z.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).length, 6);
    assert.equal(readFileSync(join(dir, 'aula.pdf')).subarray(0, 4).toString(), '%PDF');
    assert.ok(existsSync(join(dir, 'aula-html', 'aula.html')));
    for (const f of ['deck-stage.js', 'support.js', 'fonts.css', 'apresentador.js', 'transicao.js', 'lina-geometry.js',
      'lina-dither-field.js', 'vendor/react.production.min.js', 'fonts/Outfit-Light.ttf', 'fonts/OFL.txt'])
      assert.ok(existsSync(join(dir, 'aula-html', f)), f);
    assert.deepEqual(await distorcidas(join(dir, 'aula.pptx')), []);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// Foto de uma pasta (arquivos e subpastas com mtime e tamanho), sem node_modules.
const foto = (dir, rel = '') => !existsSync(dir) ? ['(ausente)'] : readdirSync(dir).filter((n) => n !== 'node_modules').sort().flatMap((n) => {
  const p = join(dir, n), s = statSync(p);
  return [`${rel}${n} ${s.mtimeMs} ${s.isDirectory() ? 'dir' : s.size}`, ...(s.isDirectory() ? foto(p, `${rel}${n}/`) : [])];
});

test('deck e documento não gravam no plugin (só node_modules)', { skip, ...TEMPO }, () => {
  const pastas = ['templates/apresentacao/potx', 'templates/documento-a4/word'].map((p) => join(raiz, p));
  const dir = novaPasta();
  try {
    // Dependências antes da foto: a primeira execução grava node_modules (fora da comparação).
    iniciar(dir);
    assert.equal(roda(dir, ['iniciar', 'documento', 'rel', '--modelo', 'relatorio']).status, 0);
    for (const a of [['deck', 'aula.deck.js'], ['documento', 'rel.documento.js']]) {
      const antes = pastas.map((p) => foto(p));
      const r = roda(dir, a);
      assert.equal(r.status, 0, r.stderr);
      assert.deepEqual(pastas.map((p) => foto(p)), antes, `${a[0]} gravou dentro do plugin`);
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('rodapé do opcoes e do --rodape chega ao HTML e ao pptx', { skip, ...TEMPO }, async () => {
  const dir = novaPasta();
  try {
    iniciar(dir);
    const rodape = async (...a) => {
      const r = roda(dir, ['deck', 'aula.deck.js', ...a]);
      assert.equal(r.status, 0, r.stderr);
      const z = await JSZip.loadAsync(readFileSync(join(dir, 'aula.pptx')));
      const xmls = await Promise.all(Object.keys(z.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).map((n) => z.file(n).async('string')));
      return [readFileSync(join(dir, 'aula-html', 'aula.html'), 'utf8'), xmls.join('')];
    };
    let [html, pptx] = await rodape();
    assert.ok(html.includes('Seminário de pesquisa · LInA'));
    assert.ok(pptx.includes('Seminário de pesquisa · LInA'));
    [html, pptx] = await rodape('--rodape', 'Outro rodapé');
    assert.ok(html.includes('Outro rodapé') && !html.includes('Seminário de pesquisa · LInA'));
    assert.ok(pptx.includes('Outro rodapé'));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('imagem relativa ao deck', { skip, ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    const arq = iniciar(dir);
    copyFileSync(join(raiz, 'assets/logos-institutions/funcap/funcap-horizontal-cor.png'), join(dir, 'foto.png'));
    const src = readFileSync(arq, 'utf8');
    assert.ok(src.includes("A('gen/provisoria.png')"));
    writeFileSync(arq, src.replace("A('gen/provisoria.png')", "'foto.png'"));
    const r = roda(dir, ['deck', 'aula.deck.js']);
    assert.equal(r.status, 0, r.stderr);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('imagem com espaço no nome', { skip, ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    const arq = iniciar(dir);
    copyFileSync(join(raiz, 'assets/logos-institutions/funcap/funcap-horizontal-cor.png'), join(dir, 'minha foto.png'));
    writeFileSync(arq, readFileSync(arq, 'utf8').replace("A('gen/provisoria.png')", "'minha foto.png'"));
    const r = roda(dir, ['deck', 'aula.deck.js']);
    assert.equal(r.status, 0, r.stderr);
    assert.doesNotMatch(r.stderr, /^\s+at /m);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('layout inexistente', { skip, ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    writeFileSync(join(dir, 'ruim.deck.js'), "module.exports = ({ s }) => { s('9.9 Nada', {}); };\n");
    const r = roda(dir, ['deck', 'ruim.deck.js']);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /não existe/);
    assert.match(r.stderr, /lina-design-system layouts/);
    assert.doesNotMatch(r.stderr, /^\s+at /m);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('saída aberta em outro programa dá erro limpo', { skip: skip || (process.platform === 'win32' && 'Windows'), ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    iniciar(dir);
    // pptx de destino é uma pasta: copyFileSync falha (EISDIR/EBUSY) como num arquivo aberto no PowerPoint.
    mkdirSync(join(dir, 'aula.pptx'));
    const r = roda(dir, ['deck', 'aula.deck.js']);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /não consegui gravar .*aula\.pptx.*feche-o/);
    assert.doesNotMatch(r.stderr, /^\s+at /m);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('--saida apontando para arquivo dá erro limpo', { skip, ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    iniciar(dir);
    writeFileSync(join(dir, 'arquivo'), 'x');
    const r = roda(dir, ['deck', 'aula.deck.js', '--saida', 'arquivo']);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /não consegui criar a pasta .*arquivo/);
    assert.doesNotMatch(r.stderr, /^\s+at /m);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('gerar de novo limpa o HTML', { skip, ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    iniciar(dir);
    assert.equal(roda(dir, ['deck', 'aula.deck.js']).status, 0);
    writeFileSync(join(dir, 'aula-html', 'velho.png'), 'x');
    const r = roda(dir, ['deck', 'aula.deck.js']);
    assert.equal(r.status, 0, r.stderr);
    assert.ok(!existsSync(join(dir, 'aula-html', 'velho.png')));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('sem pdftoppm', { skip: skip || (process.platform === 'win32' && 'Windows'), ...TEMPO }, () => {
  const dir = novaPasta();
  try {
    iniciar(dir);
    // PATH só com atalhos para node, Python e soffice: dir próprio, sem pdftoppm.
    const bins = join(dir, 'bins');
    mkdirSync(bins);
    const py = acharPython().cmd;
    for (const [nome, alvo] of [['node', process.execPath], ['python3', py], ['soffice', acharSoffice()]])
      symlinkSync(alvo, join(bins, nome));
    const r = roda(dir, ['deck', 'aula.deck.js'], { ...process.env, PATH: bins });
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stderr, /Sem pdftoppm/);
    assert.ok(existsSync(join(dir, 'aula-html', 'aula.html')));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('dois decks ao mesmo tempo', { skip, ...TEMPO }, async () => {
  const a = novaPasta(), b = novaPasta();
  try {
    iniciar(a); iniciar(b);
    const codigo = (cwd) => new Promise((ok) => spawn(process.execPath, [bin, 'deck', 'aula.deck.js'], { cwd, stdio: 'ignore' }).on('close', ok));
    assert.deepEqual(await Promise.all([codigo(a), codigo(b)]), [0, 0]);
    assert.ok(existsSync(join(a, 'aula.pdf')) && existsSync(join(b, 'aula.pdf')));
  } finally { rmSync(a, { recursive: true, force: true }); rmSync(b, { recursive: true, force: true }); }
});
