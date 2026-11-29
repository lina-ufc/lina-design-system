// Ponte entre o plugin e o gerador de apresentação (templates/apresentacao/potx).
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { acharPrograma, rodar } from './_ambiente.mjs';
import { fail } from './_carregar.mjs';

const GERADOR = fileURLToPath(new URL('../templates/apresentacao/potx/', import.meta.url));

// Instala as dependências do gerador (npm ci) se faltar node_modules.
export function garantirDependencias() {
  if (existsSync(join(GERADOR, 'node_modules'))) return;
  process.stderr.write('Instalando dependências do gerador (só na primeira vez)…\n');
  const npm = acharPrograma('npm');
  if (!npm) fail('npm não encontrado. Instale o Node (veja lina-design-system ambiente).');
  const r = rodar(npm, ['ci', '--no-audit', '--no-fund'], { cwd: GERADOR });
  if (r.status !== 0) fail(`npm ci falhou no gerador:\n${r.stderr || r.stdout}`);
}

// Layouts do gerador: [{ nome, faixa?, unidade?, padrao?, espacos }]. Modo catálogo do build.js; não gera ativos.
export function catalogoLayouts() {
  garantirDependencias();
  const dir = mkdtempSync(join(tmpdir(), 'lina-'));
  try {
    const arq = join(dir, 'catalogo.json');
    const r = rodar(process.execPath, [join(GERADOR, 'build.js')], { cwd: GERADOR, env: { ...process.env, CATALOGO: arq } });
    if (r.status !== 0) fail(`não consegui ler os layouts do gerador:\n${r.stderr || r.stdout}`);
    return JSON.parse(readFileSync(arq, 'utf8'));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
