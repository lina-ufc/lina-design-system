// Ponte entre o plugin e o gerador de apresentação (templates/apresentacao/potx).
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { acharPrograma, acharPython, acharSoffice, instalacao, rodar } from './_ambiente.mjs';
import { distorcidas } from './_aspecto.mjs';
import { fail } from './_carregar.mjs';

const GERADOR = fileURLToPath(new URL('../templates/apresentacao/potx/', import.meta.url));
const TEMPLATE = join(GERADOR, '..');
const ASSETS = fileURLToPath(new URL('../assets/', import.meta.url));

// Instala as dependências do gerador (npm ci) se faltar node_modules (ou se o npm ci anterior foi interrompido).
// `gerador`: pasta com package.json; padrão, o gerador de apresentação.
export function garantirDependencias(gerador = GERADOR) {
  if (existsSync(join(gerador, 'node_modules', '.package-lock.json'))) return;
  process.stderr.write('Instalando dependências do gerador (só na primeira vez)…\n');
  // npm-cli.js pelo próprio node: sem shell (Windows) e sem depender do PATH.
  const bin = dirname(process.execPath);
  const cli = [join(bin, 'node_modules', 'npm', 'bin', 'npm-cli.js'), join(bin, '..', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js')].find(existsSync);
  const npm = cli ? null : acharPrograma('npm');
  if (!cli && !npm) fail('npm não encontrado. Instale o Node (veja lina-design-system ambiente).');
  const args = ['ci', '--no-audit', '--no-fund'];
  const r = cli ? rodar(process.execPath, [cli, ...args], { cwd: gerador }) : rodar(npm, args, { cwd: gerador });
  if (r.status !== 0) fail(`npm ci falhou no gerador:\n${r.stderr || r.stdout}`);
}

// Windows pode segurar a pasta por instantes (antivírus, indexador): tenta de novo e, se falhar, deixa para o SO.
export const limpar = (dir) => { try { rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch {} };

// Converte `arquivo` (pptx, docx) em PDF dentro de `pasta` pelo LibreOffice; devolve o caminho do PDF.
// Perfil próprio: duas conversões ao mesmo tempo não disputam o perfil padrão.
export function pdfPeloLibreOffice(soffice, arquivo, pasta) {
  const perfil = pathToFileURL(join(pasta, 'perfil')).href;
  const r = rodar(soffice, ['--headless', `-env:UserInstallation=${perfil}`, '--convert-to', 'pdf', '--outdir', pasta, arquivo]);
  const pdf = join(pasta, `${basename(arquivo).replace(/\.\w+$/, '')}.pdf`);
  if (r.status !== 0 || !existsSync(pdf)) throw new Error(`LibreOffice não gerou o PDF:\n${r.stderr || r.stdout}`);
  return pdf;
}

// Catálogo do gerador: { layouts: [{ nome, faixa?, unidade?, padrao?, espacos }], componentes: string[] }. Modo catálogo do build.js; não gera ativos.
export function catalogo() {
  garantirDependencias();
  const dir = mkdtempSync(join(tmpdir(), 'lina-'));
  const arq = join(dir, 'catalogo.json');
  const r = rodar(process.execPath, [join(GERADOR, 'build.js')], { cwd: GERADOR, env: { ...process.env, CATALOGO: arq } });
  const cat = r.status === 0 ? readFileSync(arq, 'utf8') : null;
  limpar(dir);
  if (cat === null) fail(`não consegui ler os layouts do gerador:\n${r.stderr || r.stdout}`);
  return JSON.parse(cat);
}

export const catalogoLayouts = () => catalogo().layouts;

// Gera <nome>.pptx, <nome>.pdf e <nome>-html/ em `saida` a partir do módulo de deck `arquivo`.
export async function gerarDeck({ arquivo, saida, rodape }) {
  const deck = resolve(arquivo);
  if (!existsSync(deck)) fail(`${arquivo} não existe. Crie um com: lina-design-system iniciar deck`);
  const nome = basename(deck).replace(/(\.deck)?\.js$/, '');
  const python = acharPython(), soffice = acharSoffice();
  if (!python) fail(`Python 3 não encontrado. Instale: ${instalacao('python')}`);
  if (!soffice) fail(`LibreOffice não encontrado (gera o PDF). Instale: ${instalacao('libreoffice')}`);
  garantirDependencias();

  const out = mkdtempSync(join(tmpdir(), 'lina-deck-'));
  const falha = (msg) => { limpar(out); fail(msg); };
  // Python no Windows lê arquivo em cp1252 se não houver UTF-8 forçado.
  // GEN dentro de `out`: ativos gerados (ícones, provisórias) não vão para o plugin, que pode ser só leitura.
  const env = { ...process.env, PYTHONUTF8: '1', OUT: out, GEN: join(out, 'gen'), DECK: deck, ...(rodape && { FOOT: rodape }) };
  const py = (script, args, e = env) => rodar(python.cmd, [...python.args, script, ...args], { cwd: GERADOR, env: e });
  const pptx = join(out, 'LINA-Apresentacao.pptx');

  let r = rodar(process.execPath, [join(GERADOR, 'build.js')], { cwd: dirname(deck), env });
  if (r.status !== 0) {
    const msg = r.stderr.match(/^Error: (.*)$/m)?.[1];
    if (msg) falha(/^layout '.*' não existe|não é espaço de/.test(msg) ? `${msg}\nVeja os layouts com: lina-design-system layouts` : msg);
    falha(`o gerador falhou:\n${r.stderr || r.stdout}`);
  }
  r = rodar(process.execPath, [join(GERADOR, 'vendor/apply_theme.js'), pptx, 'theme.json'],
    { cwd: GERADOR, env: { ...env, NODE_PATH: join(GERADOR, 'node_modules') } });
  if (r.status !== 0) falha(`apply_theme falhou:\n${r.stderr || r.stdout}`);
  r = py('post.py', [pptx], { ...env, LINA_FONTS: join(ASSETS, 'fonts') });
  if (r.status !== 0) falha(`post.py falhou:\n${r.stderr || r.stdout}`);

  const ruins = await distorcidas(pptx);
  process.stdout.write(`distorcidas: ${ruins.length}\n`);
  if (ruins.length)
    falha(`imagem distorcida (proporção do quadro diferente da imagem):\n${ruins.map((d) => `  ${d.parte} ${d.imagem}`).join('\n')}\nUse a imagem na proporção do espaço ou deixe o layout recortá-la.`);

  let pdf;
  try { pdf = pdfPeloLibreOffice(soffice, pptx, out); } catch (e) { falha(e.message); }

  // Pasta HTML: mesma lista de make.sh e downloads/empacotar.py.
  const html = join(out, `${nome}-html`);
  mkdirSync(join(html, 'vendor'), { recursive: true });
  mkdirSync(join(html, 'fonts'));
  const dc = join(html, `${nome}.html`);
  copyFileSync(join(out, 'html', 'Apresentacao.dc.html'), dc);
  // OUT é exclusivo deste build: copia img inteira (nome com espaço escapa de qualquer regex).
  cpSync(join(out, 'html', 'img'), join(html, 'img'), { recursive: true });
  for (const f of ['deck-stage.js', 'support.js']) copyFileSync(join(TEMPLATE, f), join(html, f));
  for (const f of ['react.production.min.js', 'react-dom.production.min.js']) copyFileSync(join(TEMPLATE, 'vendor', f), join(html, 'vendor', f));
  for (const f of ['fonts.css', 'apresentador.js', 'transicao.js']) copyFileSync(join(GERADOR, f), join(html, f));
  for (const f of ['lina-geometry.js', 'lina-dither-field.js']) copyFileSync(join(ASSETS, f), join(html, f));
  for (const f of ['Outfit-Light.ttf', 'Outfit-Medium.ttf', 'Outfit-ExtraBold.ttf', 'JetBrainsMono-Regular.ttf', 'STIXTwoMath.otf',
    'OFL.txt', 'OFL-JetBrainsMono.txt', 'OFL-STIXTwoMath.txt']) copyFileSync(join(ASSETS, 'fonts', f), join(html, 'fonts', f));
  r = py('embed-deck-stage.py', [dc, join(html, 'deck-stage.js')]);
  if (r.status !== 0) falha(`embed-deck-stage falhou:\n${r.stderr || r.stdout}`);
  const pdftoppm = acharPrograma('pdftoppm');
  if (pdftoppm) {
    mkdirSync(join(html, 'img', 'miniaturas'), { recursive: true });
    r = rodar(pdftoppm, ['-jpeg', '-scale-to', '960', pdf, join(html, 'img', 'miniaturas', 's')]);
    if (r.status !== 0) process.stderr.write(`pdftoppm falhou, deck HTML sem miniaturas no modo apresentador:\n${r.stderr}`);
  } else process.stderr.write('Sem pdftoppm: deck HTML sem miniaturas no modo apresentador.\n');

  const dest = resolve(saida);
  try { mkdirSync(dest, { recursive: true }); } catch (e) { falha(`não consegui criar a pasta ${dest} (${e.code ?? e.message})`); }
  const res = { pptx: join(dest, `${nome}.pptx`), html: join(dest, `${nome}-html`), pdf: join(dest, `${nome}.pdf`) };
  let alvo = '';
  try {
    for (const [de, para] of [[pptx, res.pptx], [pdf, res.pdf]]) { alvo = para; copyFileSync(de, para); }
    alvo = res.html;
    rmSync(res.html, { recursive: true, force: true });
    cpSync(html, res.html, { recursive: true });
  } catch (e) {
    falha(`não consegui gravar ${alvo}: feche-o no PowerPoint ou no leitor de PDF e rode de novo (${e.code ?? e.message})`);
  }
  limpar(out);
  return res;
}
