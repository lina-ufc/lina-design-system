import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { compararVersoes, versaoInstalada } from '../_versao.mjs';

const bin = fileURLToPath(new URL('../lina-design-system.mjs', import.meta.url));
// async: o servidor vive neste processo, spawnSync travaria a resposta.
const run = (env, ...args) => new Promise((ok) => {
  const p = spawn(process.execPath, [bin, ...args], { env: { ...process.env, CLAUDE_PLUGIN_ROOT: '', ...env } });
  let stdout = '', stderr = '';
  p.stdout.on('data', (d) => (stdout += d));
  p.stderr.on('data', (d) => (stderr += d));
  p.on('close', (status) => ok({ status, stdout, stderr }));
});

let corpo = '{"version":"9.9.9"}';
const srv = createServer((_, res) => res.end(corpo));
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
  for (const c of ['/plugin marketplace update', 'codex plugin marketplace add', 'agy plugin install']) assert.match(r.stdout, new RegExp(c));
});

test('versao no Claude Code mostra só o comando dele', async () => {
  const r = await run({ LINA_VERSAO_URL: url, CLAUDE_PLUGIN_ROOT: '/x' }, 'versao');
  assert.match(r.stdout, /Para atualizar no Claude Code: \/plugin marketplace update/);
  assert.doesNotMatch(r.stdout, /codex|agy/);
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
