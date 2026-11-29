// Ponte entre o plugin e o gerador de documento (templates/documento-a4/word): .docx e PDF na pasta do aluno.
import { copyFileSync, existsSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { acharPrograma, acharSoffice, instalacao, rodar } from './_ambiente.mjs';
import { fail } from './_carregar.mjs';
import { garantirDependencias, limpar, pdfPeloLibreOffice } from './_deck.mjs';

const GERADOR = fileURLToPath(new URL('../templates/documento-a4/word/', import.meta.url));

// Converte `docx` em PDF dentro de `pasta` (wordcraft-cli, senão LibreOffice); devolve o caminho do PDF.
export function converterPdf(docx, pasta) {
  const wordcraft = acharPrograma('wordcraft-cli');
  if (wordcraft) {
    const pdf = join(pasta, `${basename(docx).replace(/\.docx$/i, '')}.pdf`);
    const r = rodar(wordcraft, ['convert', docx, pdf]);
    if (r.status !== 0 || !existsSync(pdf)) throw new Error(`não consegui gerar o PDF:\n${r.stderr || r.stdout}`);
    return pdf;
  }
  return pdfPeloLibreOffice(acharSoffice(), docx, pasta);
}

// Gera <nome>.docx e <nome>.pdf em `saida` a partir do módulo de documento `arquivo`.
export async function gerarDocumento({ arquivo, saida }) {
  const doc = resolve(arquivo);
  if (!existsSync(doc)) fail(`${arquivo} não existe. Crie um com: lina-design-system iniciar documento --modelo relatorio|artigo|pop`);
  const nome = basename(doc).replace(/(\.documento)?\.js$/, '');
  if (!acharPrograma('wordcraft-cli') && !acharSoffice()) fail(`LibreOffice não encontrado (gera o PDF). Instale: ${instalacao('libreoffice')}`);
  garantirDependencias(GERADOR);

  const out = mkdtempSync(join(tmpdir(), 'lina-doc-'));
  const falha = (msg) => { limpar(out); fail(msg); };
  const r = rodar(process.execPath, [join(GERADOR, 'build.js')], { cwd: dirname(doc), env: { ...process.env, DOC: doc, OUT: out } });
  if (r.status !== 0) {
    // Erro do aluno (peça, meta, imagem, código): só a mensagem, sem pilha. Não-Error leva o tipo.
    const [, tipo, msg] = r.stderr.match(/^(\w*Error): (.*)$/m) ?? [];
    // Onde no arquivo do aluno: primeira referência <arquivo>:<linha> da pilha (ou do aviso de sintaxe).
    const linha = r.stderr.match(new RegExp(`${basename(doc).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}:(\\d+)`))?.[1];
    const onde = linha ? ` (${basename(doc)}, linha ${linha})` : '';
    falha(msg ? (tipo === 'Error' ? msg : `${tipo}: ${msg}`) + onde : `o gerador falhou:\n${r.stderr || r.stdout}`);
  }

  const docx = join(out, 'documento.docx');
  let pdf;
  try { pdf = converterPdf(docx, out); } catch (e) { falha(e.message); }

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
