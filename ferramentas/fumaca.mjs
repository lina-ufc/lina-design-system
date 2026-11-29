// Fumaça do roteiro do aluno: deck e documento numa pasta com espaço e acento.
// Uso: node ferramentas/fumaca.mjs [pasta]
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const bin = fileURLToPath(new URL('./lina-design-system.mjs', import.meta.url));
const base = process.argv[2] ? resolve(process.argv[2]) : mkdtempSync(join(tmpdir(), 'lina-fumaca-'));
const dir = join(base, 'pasta ç');
mkdirSync(dir, { recursive: true });

const env = { ...process.env, LINA_SEM_AVISO: '1' };
const passos = [
  ['iniciar', 'deck', 'aula final'],
  ['deck', 'aula final.deck.js'],
  ['iniciar', 'documento', 'rel', '--modelo', 'relatorio'],
  ['documento', 'rel.documento.js'],
];
for (const args of passos) {
  console.log(`> lina-design-system ${args.join(' ')}`);
  const r = spawnSync(process.execPath, [bin, ...args], { cwd: dir, env, stdio: 'inherit' });
  if (r.status !== 0) { console.error(`fumaça falhou no passo: ${args.join(' ')}`); process.exit(1); }
}

const htmlDir = join(dir, 'aula final-html');
const esperado = {
  'aula final.pptx': existsSync(join(dir, 'aula final.pptx')),
  'aula final.pdf': existsSync(join(dir, 'aula final.pdf')),
  'aula final-html/ com .html': existsSync(htmlDir) && readdirSync(htmlDir).some((f) => f.endsWith('.html')),
  'rel.docx': existsSync(join(dir, 'rel.docx')),
  'rel.pdf': existsSync(join(dir, 'rel.pdf')),
};
const faltou = Object.keys(esperado).filter((k) => !esperado[k]);
if (faltou.length) { console.error(`fumaça falhou, faltou: ${faltou.join(', ')}`); process.exit(1); }
console.log('fumaça ok');
