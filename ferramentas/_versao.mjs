// versao: lê a versão instalada (plugin.json) e compara com a publicada no GitHub.
import { readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const URL_PADRAO = 'https://raw.githubusercontent.com/lina-ufc/lina-design-system/main/plugin.json';

export const ATUALIZAR = {
  'Claude Code': ['claude plugin marketplace update lina-design-system', 'claude plugin update lina-design-system@lina-design-system'],
  Codex: ['codex plugin marketplace upgrade lina-design-system', 'codex plugin add lina-design-system@lina-design-system'],
  'Antigravity CLI': ['agy plugin install https://github.com/lina-ufc/lina-design-system'],
};

export const versaoInstalada = () =>
  JSON.parse(readFileSync(fileURLToPath(new URL('../plugin.json', import.meta.url)), 'utf8')).version;

// semver X.Y.Z; pré-release fora do escopo.
export function compararVersoes(a, b) {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number));
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
  return 0;
}

export async function versaoPublicada({ url = process.env.LINA_VERSAO_URL ?? URL_PADRAO, tempo = 2000 } = {}) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(tempo) });
    if (!r.ok) return null;
    const v = (await r.json()).version;
    return /^\d+\.\d+\.\d+$/.test(v) ? v : null;
  } catch { return null; }
}

// Variáveis não documentadas, observadas em 2026-11-29.
export const agenteDetectado = (env = process.env) =>
  env.ANTIGRAVITY_AGENT ? 'Antigravity CLI'
    : env.CODEX_THREAD_ID || env.CODEX_CI ? 'Codex'
    : env.CLAUDECODE || env.CLAUDE_PLUGIN_ROOT ? 'Claude Code'
    : null;

export function mensagemAtualizacao(nova, agente) {
  const frase = `lina-design-system ${nova} disponível.`;
  // Um comando por linha: `&&` não existe no PowerShell 5.1.
  if (agente) return [`${frase} Para atualizar no ${agente}, rode em ordem:`, ...ATUALIZAR[agente].map((c) => `  ${c}`)];
  return [`${frase} Para atualizar, rode em ordem:`, ...Object.entries(ATUALIZAR).flatMap(([a, cs]) => [`${a}:`, ...cs.map((c) => `  ${c}`)])];
}

// Consulta no máximo uma vez por dia; devolve as linhas do aviso ou []. Nunca lança.
export async function avisoDiario({ arquivo = process.env.LINA_VERSAO_ARQUIVO ?? join(tmpdir(), 'lina-design-system-versao.json'), agora = Date.now(), ...opcoes } = {}) {
  try {
    if (agora - JSON.parse(readFileSync(arquivo, 'utf8')).consultadoEm < 24 * 3600 * 1000) return [];
  } catch { /* sem arquivo ou ilegível: consulta */ }
  const nova = await versaoPublicada(opcoes);
  try { writeFileSync(arquivo, JSON.stringify({ consultadoEm: agora })); } catch { /* sem aviso uma vez a mais */ }
  return nova && compararVersoes(nova, versaoInstalada()) > 0 ? mensagemAtualizacao(nova, agenteDetectado()) : [];
}
