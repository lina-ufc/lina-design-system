// Compara as partes de dois zips OOXML (.pptx, .potx, .docx), ignorando docProps/core.xml (datas).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const JSZip = createRequire(new URL('../templates/apresentacao/potx/package.json', import.meta.url))('jszip');
const IGNORADAS = new Set(['docProps/core.xml']);

// Zips embutidos (ex.: ppt/embeddings/*.xlsx) viram suas partes normalizadas: o zip em si carrega datas.
async function partes(dados) {
  const z = await JSZip.loadAsync(dados);
  const m = new Map();
  for (const [nome, f] of Object.entries(z.files)) {
    if (f.dir || IGNORADAS.has(nome)) continue;
    const buf = await f.async('nodebuffer');
    if (/\.(xlsx|docx|pptx)$/.test(nome))
      for (const [n, b] of await partes(buf)) m.set(`${nome}!${n}`, b);
    else m.set(nome, buf);
  }
  desofuscarFontes(m);
  return m;
}

// Fontes embutidas (.odttf) são ofuscadas com um GUID aleatório (fontKey em fontTable.xml) a cada build:
// desofusca os 32 primeiros bytes e tira o fontKey do XML, para comparar só o conteúdo.
function desofuscarFontes(m) {
  const tab = m.get('word/fontTable.xml'), rels = m.get('word/_rels/fontTable.xml.rels');
  if (!tab || !rels) return;
  const alvo = {};
  for (const [, id, t] of rels.toString().matchAll(/Id="([^"]+)"[^>]*Target="([^"]+)"/g)) alvo[id] = t;
  const xml = tab.toString();
  for (const [, id, chave] of xml.matchAll(/r:id="([^"]+)"[^>]*w:fontKey="\{([^}]+)\}"/g)) {
    const k = Buffer.from(chave.replace(/-/g, ''), 'hex').reverse(), n = 'word/' + alvo[id];
    const f = Buffer.from(m.get(n)); for (let i = 0; i < 32; i++) f[i] ^= k[i % 16];
    m.set(n, f);
  }
  m.set('word/fontTable.xml', Buffer.from(xml.replace(/w:fontKey="[^"]*"/g, '')));
}

export async function diferencas(a, b) {
  const [pa, pb] = await Promise.all([partes(readFileSync(a)), partes(readFileSync(b))]);
  return [...new Set([...pa.keys(), ...pb.keys()])].sort()
    .filter((n) => !pa.get(n)?.equals(pb.get(n) ?? Buffer.alloc(0)) || !pa.has(n) || !pb.has(n));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [a, b] = process.argv.slice(2);
  if (!a || !b) { process.stderr.write('Erro: uso: node ferramentas/_ooxml.mjs <a> <b>\n'); process.exit(2); }
  const d = await diferencas(a, b);
  for (const n of d) process.stdout.write(`${n}\n`);
  process.exit(d.length ? 1 : 0);
}
