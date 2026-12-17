// SVG de todas as variantes das lâminas de Bolsas, para montar o Instagram-Bolsas.vectorcraft.
// Uso: node downloads/instagram-variantes.mjs <pasta>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fail, sharp } from '../ferramentas/_carregar.mjs';
import { capa, cronograma, inscricao, sobre, vagas } from '../ferramentas/_post-bolsas.mjs';
import { CORES, fim } from '../ferramentas/_post-pecas.mjs';

if (!process.argv[2]) fail('informe a pasta de saída: node downloads/instagram-variantes.mjs <pasta>');
const pasta = resolve(process.argv[2]);
const repo = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));

const base = createRequire(import.meta.url)('../exemplos/post-bolsas.js');
const D = { ...base, foto: repo(`exemplos/${base.foto}`) };
const S = 1; // semente fixa; os deslocamentos por lâmina são os mesmos de _post.mjs

const orientadores = [...D.orientacao, 'Diego Ricca', 'Renan Leite'];
const ecletica = {
  ...D, chamada: 'Bolsa PIBIC · Edital nº 03/2027', projeto: 'Fortaleza Eclética: traduções digitais para uma educação patrimonial',
  orientacao: ['Eugênio Moreira', 'Daniel Cardoso'], foco: 0.56, realce: 1,
};
const requisitos = ['Graduação em Arquitetura e Urbanismo ou Design', 'Interesse em análise de dados e geoprocessamento', 'Disponibilidade no turno da tarde'];
const niveis = [...D.niveis,
  { nivel: 'Doutorado', vagas: '1 vaga', valor: 'R$ 3.100', areas: 'Arquitetura, Urbanismo e Design' },
  { nivel: 'Especialização', vagas: '1 vaga', valor: 'sem bolsa', areas: 'Design' },
];
const datas7 = [...D.datas.slice(0, 3), ['Recursos', '2026-12-19'], ...D.datas.slice(3)];
const ate4 = [1, 2, 3, 4];

// Uma linha por lâmina; cada item é [nome, função que devolve o SVG].
const linhas = [
  [...ate4.map((k) => [`01-capa-${k}-orientador${k > 1 ? 'es' : ''}`, () => capa({ ...D, orientacao: orientadores.slice(0, k) })]),
    ['01-capa-subtitulo', () => capa(ecletica)]],
  [['02-sobre-sem-requisitos', () => sobre(D, S + 2)], ['02-sobre-com-requisitos', () => sobre({ ...D, requisitos }, S + 2)]],
  ate4.map((k) => [`03-vagas-${k}-${k > 1 ? 'niveis' : 'nivel'}`, () => vagas({ ...D, niveis: niveis.slice(0, k) }, S + 3)]),
  [['04-cronograma-6-datas', () => cronograma(D, S + 4)], ['04-cronograma-7-datas', () => cronograma({ ...D, datas: datas7 }, S + 4)]],
  [['05-inscricao-3-passos', () => inscricao(D, S + 5)], ['05-inscricao-4-passos', () => inscricao({ ...D, contato: 'lina@ufc.br' }, S + 5)]],
  [['06-fim-lina', () => fim(S + 6)], ['06-fim-instituicoes', () => fim(S + 6, { instituicoes: true })]],
  [['07-comum-instituicoes', () => sobre({ ...D, instituicoes: true }, S + 2)]],
];

// O VectorCraft não aplica o filtro #pinta sobre os SVG do PPGAU+D: eles viram PNG já pintado, a 4x a altura (60).
const pintados = await Promise.all(['vertical-branco', 'horizontal-cinza'].map(async (n) => {
  const svg = readFileSync(repo(`assets/logos-institutions/ppgaud/ppgaud-${n}.svg`));
  const h0 = Number(svg.toString('utf8').match(/viewBox="[\d.\-]+ [\d.\-]+ [\d.]+ ([\d.]+)"/)[1]);
  const { data, info } = await sharp()(svg, { density: 72 * 240 / h0 }).resize({ height: 240 }).png().toBuffer({ resolveWithObject: true });
  const png = await sharp()({ create: { width: info.width, height: info.height, channels: 4, background: CORES.texto } })
    .composite([{ input: data, blend: 'dest-in' }]).png().toBuffer();
  return [`data:image/svg+xml;base64,${svg.toString('base64')}`, `data:image/png;base64,${png.toString('base64')}`];
}));
const pinta = (svg) => svg.replace(/<image href="([^"]+)"([^>]*?) filter="url\(#pinta\)"\/>/g, (tudo, href, resto) => {
  const par = pintados.find(([de]) => de === href);
  return par ? `<image href="${par[1]}"${resto}/>` : tudo;
});

mkdirSync(pasta, { recursive: true });
const lista = [];
for (const [linha, itens] of linhas.entries()) {
  for (const [coluna, [nome, fazer]] of itens.entries()) {
    writeFileSync(join(pasta, `${nome}.svg`), pinta(await fazer()));
    lista.push({ nome, linha, coluna });
  }
}
writeFileSync(join(pasta, 'variantes.json'), `${JSON.stringify(lista, null, 2)}\n`);
