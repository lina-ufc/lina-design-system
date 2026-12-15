// Medida de texto com as métricas da Outfit (300 e 800) e PNG do SVG com a mesma fonte.
import { readFileSync, writeFileSync, existsSync, renameSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sharp } from './_carregar.mjs';

const dirFontes = fileURLToPath(new URL('../assets/fonts', import.meta.url));
const ARQ = { 300: 'Outfit-Light.ttf', 800: 'Outfit-ExtraBold.ttf' };
const fontes = {};

// Lê só o necessário do TTF: head, hhea, hmtx e cmap formato 4 (3,1).
function carregar(peso) {
  if (fontes[peso]) return fontes[peso];
  if (!ARQ[peso]) throw new Error(`peso ${peso} não existe: use 300 ou 800`);
  const b = readFileSync(join(dirFontes, ARQ[peso]));
  const tab = {};
  for (let i = 0; i < b.readUInt16BE(4); i++) {
    const o = 12 + i * 16;
    tab[b.toString('latin1', o, o + 4)] = b.readUInt32BE(o + 8);
  }
  const upm = b.readUInt16BE(tab.head + 18);
  const asc = b.readInt16BE(tab.hhea + 4), desc = b.readInt16BE(tab.hhea + 6);
  const nh = b.readUInt16BE(tab.hhea + 34);
  let sub = null;
  for (let i = 0; i < b.readUInt16BE(tab.cmap + 2); i++) {
    const o = tab.cmap + 4 + i * 8;
    if (b.readUInt16BE(o) === 3 && b.readUInt16BE(o + 2) === 1) sub = tab.cmap + b.readUInt32BE(o + 4);
  }
  if (sub === null || b.readUInt16BE(sub) !== 4) throw new Error(`${ARQ[peso]}: cmap (3,1) formato 4 ausente`);
  const n = b.readUInt16BE(sub + 6) / 2;
  const fim = sub + 14, ini = fim + n * 2 + 2, delta = ini + n * 2, ro = delta + n * 2;
  const glifo = (cp) => {
    for (let s = 0; s < n; s++) {
      if (cp > b.readUInt16BE(fim + s * 2)) continue;
      if (cp < b.readUInt16BE(ini + s * 2)) return 0;
      const r = b.readUInt16BE(ro + s * 2), d = b.readInt16BE(delta + s * 2);
      if (!r) return (cp + d) & 0xffff;
      const g = b.readUInt16BE(ro + s * 2 + r + (cp - b.readUInt16BE(ini + s * 2)) * 2);
      return g ? (g + d) & 0xffff : 0;
    }
    return 0;
  };
  const larg = (g) => b.readUInt16BE(tab.hmtx + Math.min(g, nh - 1) * 4);
  return (fontes[peso] = { upm, asc, desc, glifo, larg });
}

// Largura em px; `espaco` em em, somado após cada caractere. Sem kerning (medida um pouco maior, seguro).
export function medir(txt, px, peso, espaco = 0) {
  const f = carregar(peso);
  let u = 0, k = 0;
  for (const c of txt) {
    const g = f.glifo(c.codePointAt(0));
    if (!g) throw new Error(`caractere "${c}" não existe na Outfit`);
    u += f.larg(g); k++;
  }
  return (u / f.upm) * px + k * espaco * px;
}

// Quebra em espaços; palavra maior que a largura fica sozinha.
export function quebrar(txt, px, peso, largura) {
  const linhas = [];
  let atual = '';
  for (const p of txt.split(/\s+/).filter(Boolean)) {
    const t = atual ? `${atual} ${p}` : p;
    if (atual && medir(t, px, peso) > largura) { linhas.push(atual); atual = p; } else atual = t;
  }
  if (atual) linhas.push(atual);
  return linhas;
}

// Maior passo em que o texto cabe na caixa; null se nenhum.
export function caber({ txt, passos, peso, largura, altura, entrelinha, umaLinha = false }) {
  for (const px of passos) {
    const linhas = quebrar(txt, px, peso, largura);
    if (umaLinha && linhas.length > 1) continue;
    if (linhas.some((l) => medir(l, px, peso) > largura)) continue;
    if (linhas.length * px * entrelinha <= altura) return { px, linhas };
  }
  return null;
}

// Linha de base como no CSS: meia-entrelinha ao redor da altura de conteúdo (asc − desc).
export function linhaBase(topo, px, entrelinha, peso) {
  const { asc, desc, upm } = carregar(peso);
  return topo + (px * (entrelinha - (asc - desc) / upm)) / 2 + (px * asc) / upm;
}

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// `y` é o topo da caixa; cada linha vira um tspan.
export function texto({ x, y, linhas, px, peso, cor, entrelinha, espaco = 0, ancora = 'start' }) {
  const ts = linhas.map((l, i) =>
    `<tspan x="${x}" y="${+linhaBase(y + i * px * entrelinha, px, entrelinha, peso).toFixed(2)}">${esc(l)}</tspan>`).join('');
  const ls = espaco ? ` letter-spacing="${+(espaco * px).toFixed(3)}"` : '';
  return `<text font-family="Outfit" font-weight="${peso}" font-size="${px}" fill="${cor}" text-anchor="${ancora}"${ls}>${ts}</text>`;
}

// O librsvg só enxerga a Outfit do repositório via fontconfig próprio, definido antes do primeiro sharp().
export async function svgParaPng(svg) {
  const conf = join(tmpdir(), 'lina-post-fonts.conf');
  const xml = `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${esc(dirFontes)}</dir><cachedir>${esc(join(tmpdir(), 'lina-post-fontcache'))}</cachedir></fontconfig>`;
  // Regrava se mudou (outro caminho do repositório); via temporário + rename, para não truncar o arquivo em uso.
  if (!existsSync(conf) || readFileSync(conf, 'utf8') !== xml) {
    const tmp = `${conf}.${process.pid}`;
    writeFileSync(tmp, xml);
    renameSync(tmp, conf);
  }
  process.env.FONTCONFIG_FILE = conf;
  return sharp()(Buffer.from(svg)).png().toBuffer();
}
