import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { chmodSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { agenteDetectado, compararVersoes, versaoInstalada } from '../_versao.mjs';

const bin = fileURLToPath(new URL('../lina-design-system.mjs', import.meta.url));
// async: o servidor vive neste processo, spawnSync travaria a resposta.
// Cada chamada ganha arquivo de controle novo; sem LINA_VERSAO_ARQUIVO o teste tocaria o arquivo real.
const arq = () => join(mkdtempSync(join(tmpdir(), 'lina-ver-')), 'controle.json');
const run = (env, ...args) => new Promise((ok) => {
  const p = spawn(process.execPath, [bin, ...args], { env: { ...process.env, CLAUDE_PLUGIN_ROOT: '', CLAUDECODE: '', CODEX_THREAD_ID: '', CODEX_CI: '', ANTIGRAVITY_AGENT: '', LINA_SEM_AVISO: '', LINA_VERSAO_ARQUIVO: arq(), ...env } });
  let stdout = '', stderr = '';
  p.stdout.on('data', (d) => (stdout += d));
  p.stderr.on('data', (d) => (stderr += d));
  p.on('close', (status) => ok({ status, stdout, stderr }));
});

let corpo = '{"version":"9.9.9"}';
let pedidos = 0;
const srv = createServer((_, res) => { pedidos++; res.end(corpo); });
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${srv.address().port}/`;
after(() => srv.close());

test('compararVersoes compara por número', () => {
  assert.equal(compararVersoes('1.2.0', '1.10.0'), -1);
  assert.equal(compararVersoes('2.0.0', '1.9.9'), 1);
  assert.equal(compararVersoes('1.0.0', '1.0.0'), 0);
});

test('versao com publicada maior lista os três comandos', async () => {
  corpo = '{"version":"9.9.9"}';
  const r = await run({ LINA_VERSAO_URL: url }, 'versao');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, new RegExp(`lina-design-system ${versaoInstalada()}`));
  assert.match(r.stdout, /9\.9\.9 disponível/);
  for (const c of ['claude plugin marketplace update', 'codex plugin marketplace upgrade', 'agy plugin install']) assert.match(r.stdout, new RegExp(c));
  assert.doesNotMatch(r.stdout, /&&/);
});

test('versao no Claude Code mostra só o comando dele', async () => {
  const r = await run({ LINA_VERSAO_URL: url, CLAUDE_PLUGIN_ROOT: '/x' }, 'versao');
  assert.match(r.stdout, /Para atualizar no Claude Code, rode em ordem:\n  claude plugin marketplace update lina-design-system\n  claude plugin update lina-design-system@lina-design-system/);
  assert.doesNotMatch(r.stdout, /codex|agy/);
});

test('versao no Codex mostra só o comando dele', async () => {
  corpo = '{"version":"9.9.9"}';
  const r = await run({ LINA_VERSAO_URL: url, CODEX_THREAD_ID: 'x' }, 'versao');
  assert.match(r.stdout, /Para atualizar no Codex, rode em ordem:\n  codex plugin marketplace upgrade lina-design-system\n  codex plugin add lina-design-system@lina-design-system/);
  assert.doesNotMatch(r.stdout, /claude|agy/);
});

test('agenteDetectado segue a ordem Antigravity, Codex, Claude Code', () => {
  assert.equal(agenteDetectado({ CLAUDECODE: '1', CODEX_THREAD_ID: 'x' }), 'Codex');
  assert.equal(agenteDetectado({ CLAUDECODE: '1', ANTIGRAVITY_AGENT: '1' }), 'Antigravity CLI');
  assert.equal(agenteDetectado({ CODEX_CI: '1' }), 'Codex');
  assert.equal(agenteDetectado({ CLAUDECODE: '1' }), 'Claude Code');
  assert.equal(agenteDetectado({ CLAUDE_PLUGIN_ROOT: '/x' }), 'Claude Code');
  assert.equal(agenteDetectado({}), null);
});

test('versao igual diz mais nova', async () => {
  corpo = JSON.stringify({ version: versaoInstalada() });
  const r = await run({ LINA_VERSAO_URL: url }, 'versao');
  assert.equal(r.status, 0);
  assert.match(r.stdout, /mais nova/);
});

test('versao sem rede sai 0', async () => {
  const r = await run({ LINA_VERSAO_URL: 'http://127.0.0.1:1/' }, 'versao');
  assert.equal(r.status, 0);
  assert.match(r.stdout, /sem rede\?/);
});

test('aviso diário: layouts com versão nova avisa no stderr e deixa o stdout em JSON', async () => {
  corpo = '{"version":"9.9.9"}';
  const r = await run({ LINA_VERSAO_URL: url }, 'layouts', '--formato', 'json');
  assert.equal(r.status, 0, r.stderr);
  assert.ok(Array.isArray(JSON.parse(r.stdout)));
  assert.match(r.stderr, /9\.9\.9 disponível/);
});

test('aviso diário: segunda chamada no mesmo dia não consulta', async () => {
  corpo = '{"version":"9.9.9"}';
  const env = { LINA_VERSAO_URL: url, LINA_VERSAO_ARQUIVO: arq() };
  pedidos = 0;
  const a = await run(env, 'layouts');
  assert.match(a.stderr, /9\.9\.9 disponível/);
  const b = await run(env, 'layouts');
  assert.equal(pedidos, 1);
  assert.equal(b.stderr, '');
});

test('aviso diário: versao e --help não avisam nem consultam', async () => {
  pedidos = 0;
  const h = await run({ LINA_VERSAO_URL: url }, 'layouts', '--help');
  assert.equal(h.stderr, '');
  await run({ LINA_VERSAO_URL: url }, 'versao');
  assert.equal(pedidos, 1); // só a consulta do próprio versao
});

test('aviso diário: LINA_SEM_AVISO=1 desliga', async () => {
  pedidos = 0;
  const r = await run({ LINA_VERSAO_URL: url, LINA_SEM_AVISO: '1' }, 'layouts');
  assert.equal(r.stderr, '');
  assert.equal(pedidos, 0);
});

test('aviso diário: servidor mudo não atrasa além do tempo-limite nem avisa', async () => {
  const mudo = createServer(() => {});
  await new Promise((ok) => mudo.listen(0, '127.0.0.1', ok));
  const t = Date.now();
  const r = await run({ LINA_VERSAO_URL: `http://127.0.0.1:${mudo.address().port}/` }, 'layouts');
  mudo.closeAllConnections();
  mudo.close();
  assert.equal(r.status, 0);
  assert.equal(r.stderr, '');
  assert.ok(Date.now() - t < 4000, `demorou ${Date.now() - t} ms`);
});

test('aviso diário: porta fechada não avisa e mantém o código do subcomando', async () => {
  const r = await run({ LINA_VERSAO_URL: 'http://127.0.0.1:1/' }, 'layouts', '--formato', 'xml');
  assert.equal(r.status, 2);
  const ok = await run({ LINA_VERSAO_URL: 'http://127.0.0.1:1/' }, 'layouts');
  assert.equal(ok.status, 0);
  assert.equal(ok.stderr, '');
});

test('aviso diário: subcomando que trava o laço mais que o tempo-limite não perde o aviso', { skip: process.platform === 'win32' && 'falso é script sh' }, async () => {
  // pdftoppm falso dorme 2,5 s num spawnSync; a consulta só pode começar depois, senão o tempo-limite (2 s) vence.
  const lento = createServer((_, res) => setTimeout(() => res.end('{"version":"9.9.9"}'), 300));
  await new Promise((ok) => lento.listen(0, '127.0.0.1', ok));
  const pasta = mkdtempSync(join(tmpdir(), 'lina-lento-'));
  writeFileSync(join(pasta, 'pdftoppm'), '#!/bin/sh\nsleep 2.5\n');
  chmodSync(join(pasta, 'pdftoppm'), 0o755);
  writeFileSync(join(pasta, 'x.pdf'), '%PDF-1.4\n');
  const r = await run({ LINA_VERSAO_URL: `http://127.0.0.1:${lento.address().port}/`, PATH: `${pasta}:${process.env.PATH}` }, 'conferir', join(pasta, 'x.pdf'), '--saida', join(pasta, 'png'));
  lento.close();
  assert.match(r.stderr, /9\.9\.9 disponível/);
});
