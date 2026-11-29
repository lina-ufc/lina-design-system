// Falha se alguma imagem do .pptx ou .docx estiver distorcida (proporção do quadro ≠ proporção da parte recortada da imagem).
// Porta de potx/aspect.py: mesma regra, mesma tolerância (1%).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const req = createRequire(new URL('../templates/apresentacao/potx/package.json', import.meta.url));
const TOLERANCIA = 0.01; // aspect.py:19

// Por formato: partes com imagens, bloco de cada imagem e o tamanho do quadro.
const FORMATOS = {
  pptx: { partes: (z) => Object.keys(z.files).filter((n) => /^ppt\/(slides|slideLayouts)\/\w+\d+\.xml$/.test(n)).sort(), bloco: /<p:pic>[\s\S]*?<\/p:pic>/g, ext: /<a:ext cx="(\d+)" cy="(\d+)"/ },
  docx: { partes: () => ['word/document.xml'], bloco: /<w:drawing>[\s\S]*?<\/w:drawing>/g, ext: /<wp:extent cx="(\d+)" cy="(\d+)"/ },
};

export async function distorcidas(arquivo) {
  const f = FORMATOS[arquivo.match(/\.(\w+)$/)?.[1].toLowerCase()];
  if (!f) throw new Error('conferir aceita .pptx, .docx ou .pdf');
  const JSZip = req('jszip');
  const sharp = req('sharp');
  const z = await JSZip.loadAsync(readFileSync(arquivo));
  const lerTexto = (n) => z.file(n).async('string');
  const ruins = [];
  for (const n of f.partes(z)) {
    const x = await lerTexto(n);
    const rels = await lerTexto(posix.join(posix.dirname(n), '_rels', `${posix.basename(n)}.rels`));
    const rid = new Map();
    for (const [, id, alvo] of rels.matchAll(/Id="([^"]+)"[^>]*Target="([^"]+)"/g)) rid.set(id, alvo);
    for (const [, alvo, id] of rels.matchAll(/Target="([^"]+)"[^>]*Id="([^"]+)"/g)) rid.set(id, alvo);
    for (const [pic] of x.matchAll(f.bloco)) {
      const e = pic.match(/r:embed="([^"]+)"/);
      const ext = pic.match(f.ext);
      if (!e || !ext || !rid.has(e[1])) continue;
      const t = rid.get(e[1]);
      if (!/\.(png|jpe?g)$/i.test(t)) continue;
      const m = await sharp(await z.file(posix.normalize(posix.join(posix.dirname(n), t))).async('nodebuffer')).metadata();
      const [iw, ih] = m.orientation >= 5 ? [m.height, m.width] : [m.width, m.height]; // EXIF 5-8: gira 90 graus
      const c = {};
      for (const [, k, v] of (pic.match(/<a:srcRect[^>]*>/)?.[0] ?? '').matchAll(/\b([ltrb])="(-?\d+)"/g)) c[k] = Number(v) / 1e5;
      const vis = (iw * (1 - (c.l ?? 0) - (c.r ?? 0))) / (ih * (1 - (c.t ?? 0) - (c.b ?? 0)));
      const quadro = Number(ext[1]) / Number(ext[2]);
      if (Math.abs(quadro / vis - 1) > TOLERANCIA) ruins.push({ parte: n, imagem: t, quadro, recorte: vis });
    }
  }
  return ruins;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) { process.stderr.write('Erro: uso: node ferramentas/_aspecto.mjs <pptx|docx>\n'); process.exit(2); }
  const r = await distorcidas(process.argv[2]);
  for (const d of r)
    process.stdout.write(`DISTORCIDA ${d.parte} ${d.imagem} quadro ${d.quadro.toFixed(3)} imagem ${d.recorte.toFixed(3)} (${Math.round(Math.abs(d.quadro / d.recorte - 1) * 100)}%)\n`);
  process.stdout.write(`distorcidas: ${r.length}\n`);
  process.exit(r.length ? 1 : 0);
}
