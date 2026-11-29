// Procura os programas que o plugin usa e diz como instalar o que falta.
import { spawnSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { delimiter, join } from 'node:path';

const ehArquivo = (p) => { try { return statSync(p).isFile(); } catch { return false; } };

export function acharPrograma(nome, { path = process.env.PATH ?? '', locais = [], plataforma = process.platform } = {}) {
  // No Windows só as extensões de PATHEXT: `npm` sem extensão é um script bash, não roda.
  const exts = plataforma === 'win32'
    ? (process.env.PATHEXT ?? '.EXE;.CMD;.BAT;.COM').split(';').filter(Boolean)
    : [''];
  for (const dir of path.split(delimiter).filter(Boolean))
    for (const ext of exts) {
      const p = join(dir, nome + ext);
      if (ehArquivo(p)) return p;
    }
  return locais.find(existsSync) ?? null;
}

// Aspas só onde o cmd.exe precisa (espaço, & | < > ^ ( ) %). Aspa dobrada interna: `"` vira `""`.
// ponytail: `%VAR%` expande mesmo entre aspas no cmd.exe; nome de arquivo com `%` fica fora do alcance.
export const argumentoCmd = (a) => (a === '' || /[\s&|<>^()%"=,;]/.test(a) ? `"${a.replaceAll('"', '""')}"` : a);

export function rodar(cmd, args, opts = {}) {
  const shell = process.platform === 'win32' && /\.(cmd|bat)$/i.test(cmd);
  const r = spawnSync(shell ? `"${cmd}"` : cmd, shell ? args.map(argumentoCmd) : args, { encoding: 'utf8', shell, ...opts });
  return { status: r.status ?? 1, stdout: r.stdout ?? '', stderr: `${r.stderr ?? ''}${r.error ? `${r.error.message}\n` : ''}` };
}

export function acharPython(opts) {
  for (const [nome, args] of [['python3', []], ['python', []], ['py', ['-3']]]) {
    const cmd = acharPrograma(nome, opts);
    if (!cmd) continue;
    const r = rodar(cmd, [...args, '--version']);
    if (r.status === 0 && /^Python 3/.test(r.stdout + r.stderr)) return { cmd, args };
  }
  return null;
}

const LOCAIS_SOFFICE = [
  'C:\\Program Files\\LibreOffice\\program\\soffice.exe',
  '/Applications/LibreOffice.app/Contents/MacOS/soffice',
];

export const acharSoffice = (opts = {}) => acharPrograma('soffice', { locais: LOCAIS_SOFFICE, ...opts });

const INSTALACAO = {
  node: { win32: 'winget install OpenJS.NodeJS.LTS', darwin: 'brew install node', linux: 'sudo apt install nodejs' },
  python: { win32: 'winget install Python.Python.3.13', darwin: 'brew install python', linux: 'sudo apt install python3' },
  libreoffice: { win32: 'winget install TheDocumentFoundation.LibreOffice', darwin: 'brew install --cask libreoffice', linux: 'sudo apt install libreoffice' },
  poppler: { win32: 'winget install oschwartz10612.Poppler', darwin: 'brew install poppler', linux: 'sudo apt install poppler-utils' },
  git: { win32: 'winget install Git.Git', darwin: 'brew install git', linux: 'sudo apt install git' },
};

export const instalacao = (programa, plataforma = process.platform) =>
  INSTALACAO[programa][plataforma] ?? INSTALACAO[programa].linux;

// Windows: um só `winget install` com os ids dos programas que faltam.
export const instalacaoJunta = (programas) =>
  `winget install ${programas.map((p) => instalacao(p, 'win32').replace('winget install ', '')).join(' ')}`;
