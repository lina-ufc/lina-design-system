// Post de Instagram: lê o arquivo do post, monta as lâminas e grava PNG, SVG, legenda e semente.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fail, sharp } from './_carregar.mjs';
import { svgParaPng } from './_post-texto.mjs';
import { fim } from './_post-pecas.mjs';
import { capa, cronograma, fmtData, inscricao, sobre, vagas, validar } from './_post-bolsas.mjs';

// categoria → arquivo de exemplo. Só Bolsas por enquanto.
export const CATEGORIAS = { bolsas: 'post-bolsas.js' };

const e = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l.at(-1)}` : l[0] ?? '');

// Texto alternativo: uma linha por lâmina, montada dos campos.
function alternativos(f) {
  const ano0 = Number(f.datas[0][1].slice(0, 4));
  const datas = f.datas.map((d) => { const { txt, ano } = fmtData(d, ano0); return `${d[0]} ${txt}${ano ? ` ${ano}` : ''}${d[3] ? ` ${d[3]}` : ''}`; });
  return [
    `Capa: ${f.chamada}. ${f.projeto}. Orientação: ${e(f.orientacao)}.`,
    `Sobre: ${f.sobre}${f.requisitos?.length ? ` Requisitos: ${f.requisitos.join('; ')}.` : ''}${f.carga ? ` Carga: ${f.carga}.` : ''}${f.duracao ? ` Duração: ${f.duracao}.` : ''}`,
    `Vagas: ${f.niveis.map((n) => `${n.nivel}, ${n.vagas}, ${n.valor}${String(n.valor).startsWith('R$') ? ' por mês' : ''}, cursos aceitos: ${n.areas}`).join('; ')}.`,
    `Cronograma: ${datas.join('; ')}.`,
    `Inscrição: ${f.inscricao.url}${f.documentos?.length ? `. Anexe: ${e(f.documentos)}` : ''}. Edital: ${f.edital}${f.contato ? `. Dúvidas: ${f.contato}` : ''}.`,
    'Fim: ícones de curtir, comentar, compartilhar e salvar.',
  ];
}

// Lê o arquivo, valida e monta as seis lâminas. Cada falha vira um problema; as lâminas boas seguem.
async function montar(arquivo, semente) {
  const abs = resolve(arquivo);
  if (!existsSync(abs)) fail(`${arquivo} não existe. Crie um com: lina-design-system iniciar post --categoria bolsas`);
  let f;
  try { f = createRequire(import.meta.url)(abs); } catch (err) { fail(`não consegui ler ${arquivo}: ${err.message.split('\n')[0]}`); }
  if (f === null || typeof f !== 'object') fail(`${arquivo} deve exportar um objeto (module.exports = { ... })`);
  if (!Object.hasOwn(CATEGORIAS, f.categoria)) fail(`categoria "${f.categoria}" ainda não existe; disponível: ${Object.keys(CATEGORIAS).join(', ')}`);
  const erros = validar(f);
  if (erros.length) return { f, problemas: erros, svgs: [] };
  if (f.foto) f = { ...f, foto: resolve(dirname(abs), f.foto) };
  const s = semente ?? (f.semente == null ? Math.floor(Math.random() * 1e9) : Number(f.semente));
  if (!Number.isFinite(s)) fail(`"semente" deve ser um número, veio ${JSON.stringify(f.semente)}`);
  const feitas = [() => capa(f), () => sobre(f, s + 2), () => vagas(f, s + 3), () => cronograma(f, s + 4), () => inscricao(f, s + 5), () => fim(s + 6, { instituicoes: f.instituicoes })];
  const problemas = [], svgs = [];
  for (const fazer of feitas) {
    try { svgs.push(await fazer()); } catch (err) { problemas.push(err.message); svgs.push(null); }
  }
  return { f, s, problemas, svgs, nome: basename(abs).replace(/(\.post)?\.js$/, '') };
}

// Gera <saida>/<nome>-post/: 01..06 em PNG e SVG, legenda.txt e semente.txt.
export async function gerarPost({ arquivo, saida = '.', semente }) {
  const r = await montar(arquivo, semente);
  if (r.problemas.length) fail(r.problemas.join('\n'));
  const pasta = join(resolve(saida), `${r.nome}-post`);
  mkdirSync(pasta, { recursive: true });
  const pngs = [];
  for (const [i, svg] of r.svgs.entries()) {
    const n = String(i + 1).padStart(2, '0');
    writeFileSync(join(pasta, `${n}.svg`), svg);
    writeFileSync(join(pasta, `${n}.png`), await svgParaPng(svg));
    pngs.push(join(pasta, `${n}.png`));
  }
  writeFileSync(join(pasta, 'legenda.txt'), `${r.f.legenda ?? ''}\n\nTexto alternativo\n${alternativos(r.f).join('\n')}\n`);
  writeFileSync(join(pasta, 'semente.txt'), `${r.s}\n`);
  return { pasta, pngs };
}

// Valida e monta o layout sem gravar o post; grava p-1..p-6 (540 × 675) em `saida` ou num temporário.
export async function conferirPost(arquivo, { saida } = {}) {
  const r = await montar(arquivo);
  const dest = saida ? resolve(saida) : mkdtempSync(join(tmpdir(), 'lina-conferir-post-'));
  mkdirSync(dest, { recursive: true });
  for (const f of readdirSync(dest)) if (/^p-\d+\.png$/.test(f)) rmSync(join(dest, f));
  const paginas = [];
  for (const [i, svg] of r.svgs.entries()) {
    if (!svg) continue;
    const png = join(dest, `p-${i + 1}.png`);
    writeFileSync(png, await sharp()(await svgParaPng(svg)).resize(540, 675).png().toBuffer());
    paginas.push(png);
  }
  return { problemas: r.problemas, paginas };
}
