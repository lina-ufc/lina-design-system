// Componentes do deck com as regras das páginas do site (capitulos/componentes/*.html).
// Nomes dos comp.* vêm do gerador (catalogo()); texto, dos fragmentos. Nada escrito à mão em dois lugares.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { catalogo } from './_deck.mjs';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const PASTA = join(RAIZ, 'capitulos', 'componentes');
const NOMEADAS = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

// Sem tags, entidades decodificadas, espaços colapsados. Fragmentos são HTML simples e controlados: regex basta.
const texto = (html) => html.replace(/<[^>]*>/g, '')
  .replace(/&(?:#(\d+)|#x([0-9a-f]+)|(\w+));/gi, (m, d, h, n) =>
    d ? String.fromCodePoint(+d) : h ? String.fromCodePoint(parseInt(h, 16)) : (NOMEADAS[n.toLowerCase()] ?? m))
  .replace(/\s+/g, ' ').trim();

const itens = (bloco) => { // um item por <li>; sem lista, por <p>
  const li = [...bloco.matchAll(/<li>([\s\S]*?)<\/li>/g)];
  return (li.length ? li : [...bloco.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)]).map((m) => texto(m[1]));
};

export function lerComponentes() {
  const arqs = readdirSync(PASTA).filter((f) => /^\d+-.*\.html$/.test(f)).sort((a, b) => parseInt(a) - parseInt(b));
  return arqs.map((f) => {
    const arq = join(PASTA, f), html = readFileSync(arq, 'utf8');
    const h2 = html.match(/<h2([^>]*)>([\s\S]*?)<\/h2>/);
    const bloco = (cls) => html.match(new RegExp(`<div class="${cls}">([\\s\\S]*?)</div>`))?.[1] ?? '';
    const comoPedir = {};
    for (const [, dt, dd] of html.matchAll(/<dt>([\s\S]*?)<\/dt>\s*<dd>([\s\S]*?)<\/dd>/g)) {
      const k = { slide: 'slide', word: 'word', latex: 'latex' }[texto(dt).toLowerCase()];
      if (k) comoPedir[k] = texto(dd);
    }
    return {
      titulo: texto(h2[2]),
      comp: (h2[1].match(/data-comp="([^"]*)"/)?.[1] ?? '').split(/\s+/).filter(Boolean),
      regra: texto(html.match(/<p class="regra">([\s\S]*?)<\/p>/)?.[1] ?? ''),
      faca: itens(bloco('faca')),
      naoFaca: itens(bloco('nao')),
      comoPedir,
      pagina: relative(RAIZ, arq).replaceAll('\\', '/'),
    };
  });
}

// { componentes, semPagina }: semPagina = comp.* do gerador sem fragmento no site.
export function listarComponentes() {
  const componentes = lerComponentes();
  const comPagina = new Set(componentes.flatMap((c) => c.comp));
  return { componentes, semPagina: catalogo().componentes.filter((n) => !comPagina.has(n)) };
}
