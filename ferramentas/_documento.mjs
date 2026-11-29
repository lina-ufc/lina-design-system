// Ponte entre o plugin e o gerador de documento (templates/documento-a4/word): .docx e PDF na pasta do aluno.
import { copyFileSync, existsSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { acharPrograma, acharSoffice, instalacao, rodar } from './_ambiente.mjs';
import { fail } from './_carregar.mjs';
import { garantirDependencias, limpar } from './_deck.mjs';

const GERADOR = fileURLToPath(new URL('../templates/documento-a4/word/', import.meta.url));

// Gera <nome>.docx e <nome>.pdf em `saida` a partir do módulo de documento `arquivo`.
export async function gerarDocumento({ arquivo, saida }) {
  const doc = resolve(arquivo);
  if (!existsSync(doc)) fail(`${arquivo} não existe. Crie um com: lina-design-system iniciar documento --modelo relatorio|artigo|pop`);
  const nome = basename(doc).replace(/(\.documento)?\.js$/, '');
  const wordcraft = acharPrograma('wordcraft-cli'), soffice = wordcraft ? null : acharSoffice();
  if (!wordcraft && !soffice) fail(`LibreOffice não encontrado (gera o PDF). Instale: ${instalacao('libreoffice')}`);
  garantirDependencias(GERADOR);

  const out = mkdtempSync(join(tmpdir(), 'lina-doc-'));
  const falha = (msg) => { limpar(out); fail(msg); };
  let r = rodar(process.execPath, [join(GERADOR, 'build.js')], { cwd: dirname(doc), env: { ...process.env, DOC: doc, OUT: out } });
  if (r.status !== 0) {
    // Erro do aluno (peça, meta, imagem, código): só a mensagem, sem pilha. Não-Error leva o tipo.
    const [, tipo, msg] = r.stderr.match(/^(\w*Error): (.*)$/m) ?? [];
    // Onde no arquivo do aluno: primeira referência <arquivo>:<linha> da pilha (ou do aviso de sintaxe).
    const linha = r.stderr.match(new RegExp(`${basename(doc).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}:(\\d+)`))?.[1];
    const onde = linha ? ` (${basename(doc)}, linha ${linha})` : '';
    falha(msg ? (tipo === 'Error' ? msg : `${tipo}: ${msg}`) + onde : `o gerador falhou:\n${r.stderr || r.stdout}`);
  }

  const docx = join(out, 'documento.docx'), pdf = join(out, 'documento.pdf');
  // Perfil próprio do LibreOffice: dois documentos ao mesmo tempo não disputam o perfil padrão.
  r = wordcraft
    ? rodar(wordcraft, ['convert', docx, pdf])
    : rodar(soffice, ['--headless', `-env:UserInstallation=${pathToFileURL(join(out, 'perfil')).href}`, '--convert-to', 'pdf', '--outdir', out, docx]);
  if (r.status !== 0 || !existsSync(pdf)) falha(`não consegui gerar o PDF:\n${r.stderr || r.stdout}`);

  const dest = resolve(saida);
  try { mkdirSync(dest, { recursive: true }); } catch (e) { falha(`não consegui criar a pasta ${dest} (${e.code ?? e.message})`); }
  const res = { docx: join(dest, `${nome}.docx`), pdf: join(dest, `${nome}.pdf`) };
  let alvo = '';
  try {
    for (const [de, para] of [[docx, res.docx], [pdf, res.pdf]]) { alvo = para; copyFileSync(de, para); }
  } catch (e) {
    falha(`não consegui gravar ${alvo}: feche-o no Word ou no leitor de PDF e rode de novo (${e.code ?? e.message})`);
  }
  limpar(out);
  return res;
}
