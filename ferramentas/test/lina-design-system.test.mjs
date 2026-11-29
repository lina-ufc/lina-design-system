import { test } from 'node:test';
process.env.LINA_SEM_AVISO = '1'; // nenhum teste consulta a rede nem grava o controle real
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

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

test('layouts --formato json lista os layouts do gerador', () => {
  const r = run('layouts', '--formato', 'json');
  assert.equal(r.status, 0, r.stderr);
  const cat = JSON.parse(r.stdout);
  assert.ok(cat.find((l) => l.nome === '1.2 Capa').espacos.includes('Título'));
  assert.ok(cat.find((l) => l.nome === '2.2 Colunas').faixa);
  assert.ok(!cat.some((l) => l.nome === '1.7 Seção'));
});

test('layouts em tabela mostra nome, faixa com unidade e espaços', () => {
  const r = run('layouts');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /1\.2 Capa +1–9 autores +.*Título/);
});

test('layouts --formato inválido sai 2', () => {
  assert.equal(run('layouts', '--formato', 'xml').status, 2);
});

test('iniciar deck copia o exemplo e recusa sobrescrever', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lina-'));
  try {
    const roda = (...a) => spawnSync(process.execPath, [bin, ...a], { encoding: 'utf8', cwd: dir });
    const r = roda('iniciar', 'deck', 'seminario');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /lina-design-system deck seminario\.deck\.js/);
    const exemplo = fileURLToPath(new URL('../../exemplos/deck-minimo.js', import.meta.url));
    assert.equal(readFileSync(join(dir, 'seminario.deck.js'), 'utf8'), readFileSync(exemplo, 'utf8'));
    const r2 = roda('iniciar', 'deck', 'seminario');
    assert.equal(r2.status, 2);
    assert.match(r2.stderr, /já existe/);
    assert.equal(roda('iniciar', 'deck', 'seminario.deck.js').status, 2); // não vira seminario.deck.js.deck.js
    assert.equal(existsSync(join(dir, 'seminario.deck.js.deck.js')), false);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('iniciar sem deck sai 2', () => {
  const r = run('iniciar');
  assert.equal(r.status, 2);
  assert.match(r.stderr, /iniciar deck/);
});

const raiz = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, '').replaceAll('\\', '/');

test('iniciar documento copia o exemplo do modelo, troca __PLUGIN__ e recusa sobrescrever', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lina-'));
  try {
    const roda = (...a) => spawnSync(process.execPath, [bin, ...a], { encoding: 'utf8', cwd: dir });
    for (const m of ['relatorio', 'artigo', 'pop']) {
      const r = roda('iniciar', 'documento', `d-${m}`, '--modelo', m);
      assert.equal(r.status, 0, r.stderr);
      assert.match(r.stdout, new RegExp(`lina-design-system documento d-${m}\\.documento\\.js`));
      const exemplo = fileURLToPath(new URL(`../../exemplos/documento-${m}.js`, import.meta.url));
      const texto = readFileSync(exemplo, 'utf8');
      assert.equal(readFileSync(join(dir, `d-${m}.documento.js`), 'utf8'), texto.split('__PLUGIN__').join(raiz));
      if (m !== 'pop') { // o POP não tem figura
        const imagem = readFileSync(join(dir, `d-${m}.documento.js`), 'utf8').match(/const IMAGEM = '([^']*)'/)?.[1];
        assert.ok(imagem && existsSync(imagem), `imagem do exemplo ${m} existe: ${imagem}`);
      }
    }
    const r2 = roda('iniciar', 'documento', 'd-pop', '--modelo', 'pop');
    assert.equal(r2.status, 2);
    assert.match(r2.stderr, /já existe/);
    assert.equal(roda('iniciar', 'documento', 'd-pop.documento.js', '--modelo', 'pop').status, 2);
    assert.equal(existsSync(join(dir, 'd-pop.documento.js.documento.js')), false);
    const r3 = roda('iniciar', 'documento', '--modelo', 'pop'); // nome padrão
    assert.equal(r3.status, 0, r3.stderr);
    assert.equal(existsSync(join(dir, 'documento.documento.js')), true);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('iniciar documento sem --modelo ou com modelo inválido sai 2', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lina-'));
  try {
    const roda = (...a) => spawnSync(process.execPath, [bin, ...a], { encoding: 'utf8', cwd: dir });
    for (const a of [['iniciar', 'documento', 'x'], ['iniciar', 'documento', 'x', '--modelo', 'tese']]) {
      const r = roda(...a);
      assert.equal(r.status, 2);
      assert.match(r.stderr, /Erro: escolha o modelo com --modelo relatorio, artigo ou pop/);
    }
    assert.equal(existsSync(join(dir, 'x.documento.js')), false);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('ajuda geral cita o roteiro do documento', () => {
  assert.match(run('--help').stdout, /iniciar documento/);
});

test('cores repassa textura --list-colors', () => {
  const r = run('cores');
  const ref = spawnSync(process.execPath, [fileURLToPath(new URL('../textura.mjs', import.meta.url)), '--list-colors'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(r.stdout.length > 0);
  assert.equal(r.stdout, ref.stdout);
});

test('textura grava o --out na pasta atual', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lina-tex-'));
  try {
    const r = spawnSync(process.execPath, [bin, 'textura', '--mode', 'field', '--seed', '7', '--width', '100', '--height', '100', '--cells', '10', '--colors', 'creme,ferro', '--out', 't.svg'], { cwd: dir, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.ok(existsSync(join(dir, 't.svg')));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('imagem com foto inexistente sai 2', () => {
  const r = run('imagem', 'nao-existe.jpg', '--tones', 'ferro,ferro,creme');
  assert.equal(r.status, 2);
  assert.match(r.stderr, /foto não encontrada/);
});

test('textura --help e imagem --help mostram o Uso da ferramenta', () => {
  assert.match(run('textura', '--help').stdout, /--mode/);
  assert.match(run('imagem', '--help').stdout, /dither/);
});
