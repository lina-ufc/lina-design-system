// conferir: checa imagem distorcida e gera uma PNG por página (50 dpi) para o aluno olhar.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, extname, join, resolve } from 'node:path';
import { acharPrograma, acharSoffice, instalacao, rodar } from './_ambiente.mjs';
import { distorcidas } from './_aspecto.mjs';
import { fail } from './_carregar.mjs';
import { limpar, pdfPeloLibreOffice } from './_deck.mjs';
import { converterPdf } from './_documento.mjs';

export async function conferir(arquivo, { saida } = {}) {
  const ext = extname(arquivo).toLowerCase();
  if (!['.pptx', '.docx', '.pdf'].includes(ext)) fail('conferir aceita .pptx, .docx ou .pdf');
  if (!existsSync(arquivo)) fail(`${arquivo} não existe.`);
  const orig = resolve(arquivo);
  const nome = basename(orig, extname(orig));
  let problemas = [];
  if (ext !== '.pdf') {
    try { problemas = (await distorcidas(orig)).map((d) => `imagem distorcida: ${d.imagem}`); }
    catch (e) { fail(`${arquivo} não é um ${ext} válido (${e.message.split('\n')[0]})`); }
  }

  let dest;
  if (saida) { dest = resolve(saida); mkdirSync(dest, { recursive: true }); }
  else dest = mkdtempSync(join(tmpdir(), `lina-conferir-${nome}-`));

  // --saida reaproveitada: páginas velhas somem, senão misturam com as novas (pdftoppm zera conforme o total).
  for (const f of readdirSync(dest)) if (/^p-\d+\.png$/.test(f)) rmSync(join(dest, f));

  const pdftoppm = acharPrograma('pdftoppm'), wordcraft = acharPrograma('wordcraft-cli'), soffice = acharSoffice();
  const aviso = `sem pdftoppm nem wordcraft-cli: páginas não renderizadas. ${instalacao('poppler')}`;
  const res = { problemas, paginas: [] };
  const pngs = () => readdirSync(dest).filter((f) => /^p-\d+\.png$/.test(f)).sort((a, b) => parseInt(a.slice(2)) - parseInt(b.slice(2))).map((f) => join(dest, f));

  // Docx sem pdftoppm: o wordcraft-cli renderiza página a página.
  if (!pdftoppm && ext === '.docx' && wordcraft) {
    const ok = (r) => r.status === 0 || fail(`wordcraft-cli falhou: ${(r.stderr || r.stdout).trim().split('\n')[0]}`);
    const info = rodar(wordcraft, ['info', orig]);
    ok(info);
    const n = JSON.parse(info.stdout).pages;
    for (let i = 1; i <= n; i++) ok(rodar(wordcraft, ['render', orig, join(dest, `p-${i}.png`), '--page', String(i), '--scale', '0.5']));
    res.paginas = pngs();
    return res;
  }
  // Converter só se couber: pptx precisa de LibreOffice; docx, de wordcraft-cli ou LibreOffice.
  if (!pdftoppm || (ext === '.pptx' && !soffice) || (ext === '.docx' && !wordcraft && !soffice)) return { ...res, aviso };
  const tmp = mkdtempSync(join(tmpdir(), 'lina-conferir-'));
  try {
    const pdf = ext === '.pdf' ? orig : ext === '.pptx' ? pdfPeloLibreOffice(soffice, orig, tmp) : converterPdf(orig, tmp);
    const r = rodar(pdftoppm, ['-r', '50', '-png', pdf, join(dest, 'p')]);
    if (r.status !== 0) throw new Error(`pdftoppm falhou:\n${r.stderr}`);
  } catch (e) { limpar(tmp); fail(e.message); }
  limpar(tmp);
  res.paginas = pngs();
  return res;
}
