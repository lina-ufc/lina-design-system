// Peças comuns das lâminas de post: cores, grade, tag, rodapé, ícones e a lâmina Fim.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { load, sharp, lerFoto } from './_carregar.mjs';
import { texto, medir } from './_post-texto.mjs';

const { LinaPalette, LinaTexture, LinaImage } = load();
const { LinaGeometry } = globalThis;
const C = LinaPalette.COLORS;
const assets = (p) => fileURLToPath(new URL(`../assets/${p}`, import.meta.url));

// "Escurecido k" = mistura com preto.
const escurece = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('');
const tons = [C['turquesa-fundo'], ...[0.22, 0.44, 0.66].map((k) => escurece(C['turquesa-fundo'], k))];
export const CORES = { fundo: tons[0], texto: C.creme, dest: C.damasco, tinta: C['turquesa-tinta'], linha: tons[1], tons };

// Campo de 23 × 23 células de 40 px em (80, 200).
export const celula = (x, y) => [80 + 40 * x, 200 + 40 * y];

export const fio = (x, y, w, cor) => `<rect x="${x}" y="${y}" width="${w}" height="4" fill="${cor}"/>`;
// Canto de 10 px; o contorno de 4 px fica por dentro da caixa.
export const bloco = ({ x, y, w, h, fundo, contorno }) => contorno
  ? `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="8" fill="${fundo || 'none'}" stroke="${contorno}" stroke-width="4"/>`
  : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fundo || 'none'}"/>`;

// Phosphor embutido: o <path> do arquivo dentro de um <svg> aninhado.
const phosphor = {};
export function icone(nome, x, y, lado, cor) {
  const arq = assets(`icons/phosphor/regular/${nome}.svg`);
  if (!existsSync(arq)) throw new Error(`ícone "${nome}" não existe`);
  phosphor[nome] ??= readFileSync(arq, 'utf8').match(/<path[^>]*\/>/g).join('');
  return `<svg data-icone="${nome}" x="${x}" y="${y}" width="${lado}" height="${lado}" viewBox="0 0 256 256" fill="${cor}">${phosphor[nome]}</svg>`;
}

// Rótulo: frase em 300 a 35 px; ícone de 1,2 em e folga de 0,4 em antes do texto (sem ícone, só o texto). `larg` é a largura total.
export function rotulo({ x, y, txt, icone: nome, cor }) {
  const px = 35, ent = 1.2, lado = 1.2 * px, tx = nome ? x + lado + 0.4 * px : x;
  return {
    svg: (nome ? icone(nome, x, y, lado, cor) : '') + texto({ x: tx, y, linhas: [txt], px, peso: 300, cor, entrelinha: ent }),
    altura: px * ent, larg: (nome ? lado + 0.4 * px : 0) + medir(txt, px, 300),
  };
}

// Logos como <image> em base64; o filtro #pinta pinta o alfa na cor do texto. `arq` é relativo a assets/.
const dataUri = {};
function logo(arq, h, x, y) {
  if (!existsSync(assets(arq))) throw new Error(`logo "${arq}" não existe`);
  const png = arq.endsWith('.png'), f = readFileSync(assets(arq));
  const [w, h0] = png ? [f.readUInt32BE(16), f.readUInt32BE(20)]
    : f.toString('utf8').match(/viewBox="[\d.\-]+ [\d.\-]+ ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
  dataUri[arq] ??= `data:image/${png ? 'png' : 'svg+xml'};base64,${f.toString('base64')}`;
  const larg = +(h * w / h0).toFixed(2);
  return { larg, svg: `<image href="${dataUri[arq]}" x="${x}" y="${y}" width="${larg}" height="${h}" filter="url(#pinta)"/>` };
}

const SETA = [[0, 4, 2], [2, 4, 2], [4, 4, 2], [6, 4, 2], [4, 0, 2], [6, 2, 2], [8, 4, 2], [6, 6, 2], [4, 8, 2]];
const seta = (x, y, cor) => `<path data-seta="1" transform="translate(${x} ${y})" fill="${cor}" d="${LinaGeometry.outlinePath(SETA, 0.5, 6)}"/>`;

const G = (t) => t.trim().split(/\s+/);
const BITS = {
  curtir: G(`.............. ..###....###.. .#####..#####. ##...####...## ##....##....## ##..........## ##..........## .##........##. ..##......##.. ...##....##... ....##..##.... .....####..... ......##...... ..............`),
  comentar: G(`..##########.. .############. ##..........## ##..........## ##..........## ##..........## ##..........## ##..........## ##..........## .############. ..##########.. ..###......... ..##.......... ..............`),
  compartilhar: G(`............## .........##### ......#######. ...######..##. ######.....##. ####......##.. ..####....##.. ....###...##.. ......##.##... ......##.##... .......####... .......###.... ........##.... ........##....`),
  salvar: G(`..##########.. ..##########.. ..##......##.. ..##......##.. ..##......##.. ..##......##.. ..##......##.. ..##......##.. ..##......##.. ..##..##..##.. ..##.####.##.. ..####..####.. ..###....###.. ..##......##..`),
};
function iconeCelula(nome, x, y, cor, u = 8, lado = 150) {
  const blocos = [];
  BITS[nome].forEach((l, j) => [...l].forEach((c, i) => c === '#' && blocos.push([i * 2, j * 2, 2])));
  return `<svg data-icone="${nome}" x="${x}" y="${y}" width="${lado}" height="${lado}" viewBox="0 0 ${28 * u} ${28 * u}"><path fill="${cor}" d="${LinaGeometry.outlinePath(blocos, 0.5, u)}"/></svg>`;
}

const REDUZIDOS = ['logos-institutions/iaud/iaud-simbolo-branco.svg', 'logos-institutions/ufc/ufc-brasao4-vertical-branco.png', 'logos-institutions/ppgaud/ppgaud-vertical-branco.svg'];
const COMPLETOS = ['logos-institutions/iaud/iaud-horizontal-branco.svg', 'logos-institutions/ufc/ufc-brasao3-horizontal-branco.png', 'logos-institutions/ppgaud/ppgaud-horizontal-cinza.svg'];

// Rodapé: base em y = 1270, altura 72; só a LInA, ou com `instituicoes` o fio de 2 px e as logos IAUD, UFC e PPGAU+D (intervalo 28).
function rodape(ultima, cor, instituicoes) {
  const base = 1270, GAP = 28;
  let x = 80, out = '';
  const poe = (arq, h) => { const l = logo(arq, h, x, base - h); out += l.svg; x += l.larg + GAP; };
  poe(ultima ? 'logos/sand/lina-horizontal-creme.svg' : 'logos/sand/lina-marca-creme.svg', ultima ? 64 : 72);
  if (instituicoes) {
    out += `<rect x="${x}" y="${base - 72}" width="2" height="72" fill="${cor}"/>`;
    x += 2 + GAP;
    for (const a of ultima ? COMPLETOS : REDUZIDOS) poe(a, 60);
  }
  if (!ultima) out += seta(1000 - 60, base - 60, cor);
  return out;
}

// Lâmina 1080 × 1350: fundo, camada (ou padrão de linhas), tag, corpo, rodapé. `tag` vazia omite tag e fio.
export function lamina({ corpo, camada = '', semente, ultima = false, tag = '#BOLSAS', instituicoes = false }) {
  const padrao = camada || `<path fill="none" stroke="${CORES.linha}" stroke-width="1.5" d="${LinaTexture.generate({ mode: 'dither', seed: semente, cols: 108, rows: 135, scale: 5, blank: 0.62, accent: 0, grain: 3 }).base}"/>`;
  // Altura de linha normal da Outfit: 1,26 em.
  const t = tag ? texto({ x: 80, y: 80, linhas: [tag], px: 30, peso: 800, cor: CORES.dest, entrelinha: 1.26, espaco: 0.08 }) + fio(80, 80 + 30 * 1.26 + 20, medir(tag, 30, 800, 0.08), CORES.dest) : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" width="1080" height="1350">` +
    `<defs><filter id="pinta" x="0" y="0" width="100%" height="100%"><feFlood flood-color="${CORES.texto}"/><feComposite operator="in" in2="SourceAlpha"/></filter></defs>` +
    `<rect width="1080" height="1350" fill="${CORES.fundo}"/>${padrao}${t}${corpo}${rodape(ultima, CORES.texto, instituicoes)}</svg>`;
}

// Lâmina final: quatro ícones de células em grade 2 × 2 (150 px; 110 e 130 de intervalo) centrados na área livre.
export function fim(semente, { instituicoes = false } = {}) {
  const x0 = 80 + (920 - (2 * 150 + 130)) / 2, y0 = 80 + (1054 - (2 * 150 + 110)) / 2;
  const corpo = Object.keys(BITS).map((n, i) => iconeCelula(n, x0 + (i % 2) * 280, y0 + Math.floor(i / 2) * 260, CORES.texto)).join('');
  return lamina({ corpo, semente, ultima: true, tag: '', instituicoes });
}

// Foto em 1080 × 1350 (cobrir; `foco` 0 a 1 desloca na horizontal). `realce` (0 a 1) estica os tons entre os
// percentis 2 e 98 com gama 1 + realce × 1,5, para foto clara.
async function quadro(caminho, foco, realce, W = 1080, H = 1350) {
  if (!existsSync(caminho)) throw new Error(`foto não encontrada: ${caminho}`);
  const { data, info } = await lerFoto(caminho);
  const k = Math.max(W / info.width, H / info.height), rw = Math.round(info.width * k), rh = Math.round(info.height * k);
  const out = await sharp()(data, { raw: info }).resize(rw, rh, { fit: 'fill' })
    .extract({ left: Math.min(rw - W, Math.round((rw - W) * foco)), top: Math.round((rh - H) / 2), width: W, height: H })
    .raw().toBuffer();
  if (realce) {
    const lum = (i) => 0.299 * out[i] + 0.587 * out[i + 1] + 0.114 * out[i + 2], hist = new Array(256).fill(0);
    for (let i = 0; i < out.length; i += 4) hist[Math.round(lum(i))]++;
    let acc = 0, lo = 0, hi = 255;
    for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc < W * H * 0.02) lo = v; if (acc < W * H * 0.98) hi = v; }
    const gama = 1 + realce * 1.5;
    for (let i = 0; i < out.length; i += 4) for (let c = 0; c < 3; c++)
      out[i + c] = 255 * Math.pow(Math.min(1, Math.max(0, (out[i + c] - lo) / Math.max(1, hi - lo))), gama);
  }
  return { width: W, height: H, data: out };
}

// Camada da capa: fundo e três tons de pontilhado (do mais claro ao mais escuro) da foto.
export async function pontilhada4(caminho, { foco = 0.5, realce = 0 } = {}) {
  const img = LinaImage.prepare(await quadro(caminho, foco, realce));
  let V = 0;
  const camadas = [[CORES.tons[1], -0.3], [CORES.tons[2], 0.05], [CORES.tons[3], 0.4]].map(([cor, brilho]) => {
    const res = LinaImage.process(img, { mode: 'dither', detail: 230, contrast: 0.2, brightness: brilho, midtones: 0.35 });
    const k = 1080 / res.U;
    V = res.V * k;
    return `<path fill="${cor}" fill-rule="evenodd" d="${LinaImage.outline(res, 0.25, k)}"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 ${V}" preserveAspectRatio="xMidYMid slice">` +
    `<rect width="100%" height="100%" fill="${CORES.tons[0]}"/>${camadas}</svg>`;
}
