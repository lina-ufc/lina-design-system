// Post de Bolsas: dados (validação, datas, título) e lâminas.
import { caber, texto, medir, quebrar, linhaBase } from './_post-texto.mjs';
import { CORES, celula, fio, bloco, icone, lamina, rotulo, pontilhada4 } from './_post-pecas.mjs';
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const OBRIGATORIOS = ['chamada', 'projeto', 'foto', 'orientacao', 'sobre', 'carga', 'duracao', 'niveis', 'datas', 'documentos', 'inscricao', 'edital'];
const vazio = (v) => v == null || v === '' || (Array.isArray(v) && v.length === 0);

function isoValida(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [a, m, d] = s.split('-').map(Number), t = new Date(Date.UTC(a, m - 1, d));
  return t.getUTCFullYear() === a && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

const texto1 = (v) => typeof v === 'string' && v.trim() !== '';

// Todas as mensagens de erro do formulário; vazio se está ok.
export function validar(f) {
  const erros = OBRIGATORIOS.filter((k) => vazio(f[k])).map((k) => `falta o campo "${k}"`);
  if (!f.inscricao?.url) erros.push('falta o campo "inscricao.url"');
  const lista = (k) => {
    if (f[k] == null || Array.isArray(f[k])) return f[k] || [];
    erros.push(`"${k}" deve ser uma lista, como [...]`);
    return [];
  };
  const [ori, niveis, datas] = ['orientacao', 'niveis', 'datas', 'documentos', 'requisitos'].map(lista);
  niveis.forEach((n, i) => {
    if (n == null || typeof n !== 'object') { erros.push(`o nível ${i + 1} de "niveis" está vazio`); return; }
    const rot = texto1(n.nivel) ? `"${n.nivel}"` : String(i + 1);
    for (const c of ['nivel', 'vagas', 'valor', 'areas'])
      if (!texto1(n[c])) erros.push(n[c] == null || n[c] === '' ? `falta "${c}" no nível ${rot}` : `"${c}" no nível ${rot} deve ser texto entre aspas`);
  });
  for (const [l, k, min, max, un] of [[ori, 'orientacao', 1, 4, 'nomes'], [niveis, 'niveis', 1, 4, 'níveis'], [datas, 'datas', 1, 8, 'datas']]) {
    const n = l.length;
    if (n && (n < min || n > max)) erros.push(`"${k}" aceita de ${min} a ${max} ${un}, veio ${n}`);
  }
  for (const d of datas) {
    if (!Array.isArray(d)) { erros.push('cada item de "datas" deve ser uma lista [rótulo, início]'); continue; }
    if (!d[1]) { erros.push(`falta data de início em "${d[0]}"`); continue; }
    for (const iso of [d[1], d[2]].filter(Boolean))
      if (!isoValida(iso)) erros.push(`data "${iso}" em "datas" não é AAAA-MM-DD válida`);
  }
  return erros;
}

// [rótulo, início, fim?, hora?] em "11 dez", "11 a 17 dez", "28 nov a 03 dez". `ano` só se a última data difere de ano0.
export function fmtData([, ini, fim], ano0) {
  const p = (iso) => iso.split('-').map(Number), dd = (d) => String(d).padStart(2, '0');
  const [a1, m1, d1] = p(ini), um = (m, d) => `${dd(d)} ${MES[m - 1]}`;
  let txt = um(m1, d1), a = a1;
  if (fim) {
    const [a2, m2, d2] = p(fim);
    txt = m2 === m1 ? `${dd(d1)} a ${um(m2, d2)}` : `${txt} a ${um(m2, d2)}`;
    a = a2;
  }
  return { txt, ano: a !== ano0 ? String(a) : '' };
}

// "Título: subtítulo" vira { titulo, sub } (sub com a primeira letra maiúscula).
export function dividirTitulo(projeto) {
  const i = projeto.indexOf(':');
  if (i < 0) return { titulo: projeto.trim(), sub: '' };
  const sub = projeto.slice(i + 1).trim();
  return { titulo: projeto.slice(0, i).trim(), sub: sub.charAt(0).toUpperCase() + sub.slice(1) };
}

const nao = (lam, campo, px) => new Error(`lâmina ${lam}: "${campo}" não cabe nem em ${px} px`);
// Rótulo mais largo que a caixa estoura em silêncio: vira o erro padrão.
const limite = (lam, campo, r, max) => { if (r.larg > max) throw nao(lam, campo, 35); return r; };

// Capa: chamada, título (e subtítulo) no alto, fio e orientação presa na base; foto pontilhada ao fundo.
export async function capa(f) {
  const camada = await pontilhada4(f.foto, { foco: f.foco ?? 0.5, realce: f.realce || 0 });
  const nomes = f.orientacao || [], hN = 1.5 + nomes.length * 1.5, yN = 23 - hN, W = 920;
  const caixa = (yN - 1.5) * 40, [x0, y0] = celula(0, 0);
  const { titulo, sub } = dividirTitulo(f.projeto);
  const cham = limite('Capa', 'chamada', rotulo({ x: x0, y: y0, txt: f.chamada, cor: CORES.dest }), W);
  // Respiro de uma célula no fim da caixa: 4 linhas a 152 px não colam no fio (o rascunho aprovado desce a 116).
  let corpo = cham.svg, topo = y0 + cham.altura + 24, livre = caixa - cham.altura - 24 - 40, subTxt = '';
  if (sub) {
    const s = caber({ txt: sub, passos: [50], peso: 300, largura: W, altura: Infinity, entrelinha: 1.2 });
    if (!s) throw nao('Capa', 'projeto', 50);
    livre -= 20 + s.linhas.length * 60;
    subTxt = s.linhas;
  }
  const t = caber({ txt: titulo, passos: [152, 116, 88, 70], peso: 800, largura: W, altura: livre, entrelinha: 1 });
  if (!t) throw nao('Capa', 'projeto', 70);
  corpo += texto({ x: x0, y: topo, linhas: t.linhas, px: t.px, peso: 800, cor: CORES.texto, entrelinha: 1, espaco: -0.01 });
  if (sub) corpo += texto({ x: x0, y: topo + t.linhas.length * t.px + 20, linhas: subTxt, px: 50, peso: 300, cor: CORES.texto, entrelinha: 1.2 });
  const [, fy] = celula(0, yN - 0.5), [, oy] = celula(0, yN + 0.25);
  corpo += fio(x0, fy, W, CORES.texto);
  const ori = rotulo({ x: x0, y: oy, txt: 'Orientação', icone: 'users', cor: CORES.dest });
  corpo += ori.svg;
  nomes.forEach((n, i) => {
    if (!caber({ txt: n, passos: [50], peso: 800, largura: W, altura: 60, entrelinha: 1.1, umaLinha: true })) throw nao('Capa', 'orientacao', 50);
    corpo += texto({ x: x0, y: oy + ori.altura + 12 + 4 + i * 59, linhas: [n], px: 50, peso: 800, cor: CORES.texto, entrelinha: 1.1 });
  });
  return lamina({ corpo, camada, instituicoes: f.instituicoes });
}

// Medidas de linha: ascendente até a linha de base e altura da caixa de linha.
const asc = (px, ent, peso) => ({ a: linhaBase(0, px, ent, peso), h: px * ent });
// Alinha itens pela linha de base: devolve o ascendente comum e a altura do conjunto.
const aBase = (its) => { const a = Math.max(...its.map((i) => i.a)); return { a, h: a + Math.max(...its.map((i) => i.h - i.a)) }; };
// Número grande (.n): caixa na altura do algarismo, espaçamento −0,02 em.
const num = (x, y, px, txt, cor, ancora = 'start') => texto({ x, y, linhas: [txt], px, peso: 800, cor, entrelinha: 0.72, espaco: -0.02, ancora });
const larguraNum = (txt, px) => medir(txt, px, 800, -0.02);
const quadradinho = (x, y, cor) => `<rect x="${x}" y="${y}" width="14" height="14" rx="3.5" fill="${cor}"/>`;

// Sobre: resumo e requisitos numa caixa 23 × 18; carga e duração em blocos de contorno.
export function sobre(f, semente) {
  const blocos = [['Carga', 'clock', f.carga], ['Duração', 'hourglass-medium', f.duracao]];
  const alt = 18 * 40, W = 920, [x0, y0] = celula(0, 0), reqs = f.requisitos || [];
  const ent = 1.3, cab = 42 + 24;
  let corpo = rotulo({ x: x0, y: y0, txt: 'Sobre a bolsa', icone: 'info', cor: CORES.dest }).svg, ok = null;
  for (const px of [50, 44, 40, 35]) {
    const ls = quebrar(f.sobre, px, 300, W), is = reqs.map((r) => quebrar(r, px, 300, W - 40));
    const largo = [...ls, ...is.flat()].some((l, i) => medir(l, px, 300) > (i < ls.length ? W : W - 40));
    const h = cab + ls.length * px * ent + (reqs.length ? 40 + 42 + 16 + is.flat().length * px * ent : 0);
    if (!largo && h <= alt) { ok = { px, ls, is }; break; }
  }
  if (!ok) {
    // Nomeia o campo que estoura: "sobre" se o resumo sozinho em 35 px já não cabe; senão "requisitos".
    const l35 = quebrar(f.sobre, 35, 300, W);
    const sobreCabe = l35.every((l) => medir(l, 35, 300) <= W) && cab + l35.length * 35 * ent <= alt;
    throw nao('Sobre', sobreCabe ? 'requisitos' : 'sobre', 35);
  }
  const { px, ls, is } = ok;
  let y = y0 + cab;
  if (ls.length) { corpo += texto({ x: x0, y, linhas: ls, px, peso: 300, cor: CORES.texto, entrelinha: ent }); y += ls.length * px * ent; }
  if (reqs.length) {
    y += 40;
    corpo += rotulo({ x: x0, y, txt: 'Requisitos', icone: 'list-checks', cor: CORES.dest }).svg;
    y += 42 + 16;
    is.forEach((l) => {
      corpo += quadradinho(x0, y + 0.5 * px, CORES.texto) + texto({ x: x0 + 40, y, linhas: l, px, peso: 300, cor: CORES.texto, entrelinha: ent });
      y += l.length * px * ent;
    });
  }
  blocos.forEach(([rot, ic, v], i) => {
    const [bx, by] = celula(i * 12, 19), w = 440, h = 160;
    if (!caber({ txt: v, passos: [50], peso: 800, largura: w - 88, altura: 60, entrelinha: 1.1, umaLinha: true })) throw nao('Sobre', rot === 'Carga' ? 'carga' : 'duracao', 50);
    corpo += bloco({ x: bx, y: by, w, h, contorno: CORES.texto }) + rotulo({ x: bx + 44, y: by + 34, txt: rot, icone: ic, cor: CORES.dest }).svg +
      texto({ x: bx + 44, y: by + h - 34 - 55, linhas: [v], px: 50, peso: 800, cor: CORES.texto, entrelinha: 1.1 });
  });
  return lamina({ corpo, semente, instituicoes: f.instituicoes });
}

// Posições [x, y, largura, altura] em células: 1 e 2 níveis em faixas; 3 e 4 em grade 2 × 2 (o 3º ocupa a linha de baixo).
const GRADE = [[[0, 0, 23, 23]], [[0, 0, 23, 11], [0, 12, 23, 11]], [[0, 0, 11, 11], [12, 0, 11, 11], [0, 12, 23, 11]],
  [[0, 0, 11, 11], [12, 0, 11, 11], [0, 12, 11, 11], [12, 12, 11, 11]]];

// Vagas: um bloco por nível, todos só em contorno (nenhum destaque de cor).
export function vagas(f, semente) {
  const ns = f.niveis;
  let corpo = '', falta = true;
  // Blocos estreitos usam o mesmo par vagas/valor: o maior que serve a todos.
  for (const par of PARES) {
    if (!falta) break;
    corpo = ''; falta = false;
    ns.forEach((n, i) => {
      const [gx, gy, gw, gh] = GRADE[ns.length - 1][i], W = gw * 40, h = gh * 40, cor = CORES.texto, rot = CORES.dest;
      const [bx, by] = celula(gx, gy), cx = bx + 44, cy = by + 34, cw = W - 88, ch = h - 68, ult = cy + ch;
      const reais = String(n.valor).startsWith('R$'), unico = ns.length === 1;
      if (gw === 11) {
        const r = vagaCompacta(n, { bx, by, W, h, cx, cy, cw, ch, cor, rot, reais }, par);
        if (r === null) falta = true; else corpo += r;
        return;
      }
      const pxV = unico ? 240 : 128, pxR = unico ? 130 : 84, pxA = unico ? 50 : 35;
      corpo += bloco({ x: bx, y: by, w: W, h, contorno: CORES.texto });
      corpo += limite('Vagas', 'nivel', rotulo({ x: cx, y: cy, txt: n.nivel, icone: 'graduation-cap', cor: rot }), cw).svg;
      // Pé: "Cursos aceitos" e as áreas.
      const ar = caber({ txt: n.areas, passos: [pxA], peso: 300, largura: cw, altura: Infinity, entrelinha: 1.2 });
      if (!ar) throw nao('Vagas', 'areas', pxA);
      const hPe = 42 + 6 + ar.linhas.length * pxA * 1.2, yPe = ult - hPe;
      const pe = rotulo({ x: cx, y: yPe, txt: 'Cursos aceitos', icone: 'books', cor: rot }).svg +
        texto({ x: cx, y: yPe + 48, linhas: ar.linhas, px: pxA, peso: 300, cor, entrelinha: 1.2 });
      const mes = asc(35, 1.3, 300), pm = (x, y, ancora) => texto({ x, y, linhas: ['por mês'], px: 35, peso: 300, cor, entrelinha: 1.3, ancora });
      if (unico) {
        if (larguraNum(n.vagas, pxV) > cw) throw nao('Vagas', 'vagas', pxV);
        if (larguraNum(n.valor, pxR) + (reais ? 20 + medir('por mês', 35, 300) : 0) > cw) throw nao('Vagas', 'valor', pxR);
        const lin = aBase([asc(pxR, 0.72, 800), ...(reais ? [mes] : [])]), hV = pxV * 0.72, gh = hV + 64 + lin.h;
        const folga = ch - 42 - gh - hPe;
        if (folga < 0) throw nao('Vagas', 'areas', pxA);
        const ym = cy + 42 + folga / 2, yl = ym + hV + 64;
        corpo += num(cx, ym, pxV, n.vagas, cor) + num(cx, yl + lin.a - asc(pxR, 0.72, 800).a, pxR, n.valor, cor);
        if (reais) corpo += pm(cx + larguraNum(n.valor, pxR) + 20, yl + lin.a - mes.a, 'start');
      } else {
        const aV = asc(pxV, 0.72, 800), aR = asc(pxR, 0.72, 800), hCol = pxR * 0.72 + (reais ? 4 + mes.h : 0);
        const a = Math.max(aV.a, aR.a), hL = a + Math.max(aV.h - aV.a, hCol - aR.a);
        if (larguraNum(n.vagas, pxV) + 32 + larguraNum(n.valor, pxR) > cw) throw nao('Vagas', 'vagas', pxV);
        const folga = ch - 42 - hL - hPe;
        if (folga < 0) throw nao('Vagas', 'areas', 35);
        const yl = cy + 42 + folga / 2;
        corpo += num(cx, yl + a - aV.a, pxV, n.vagas, cor) + num(cx + cw, yl + a - aR.a, pxR, n.valor, cor, 'end');
        if (reais) corpo += pm(cx + cw, yl + a - aR.a + pxR * 0.72 + 4, 'end');
      }
      corpo += pe;
    });
  }
  if (falta) {
    // Nomeia o que estoura no menor par: vagas ou valor largos demais; senão as áreas.
    const [pv, pr] = PARES[PARES.length - 1];
    ns.forEach((n, i) => {
      if (GRADE[ns.length - 1][i][2] !== 11) return;
      const cw = 440 - 88;
      if (larguraNum(n.vagas, pv) > cw) throw nao('Vagas', 'vagas', pv);
      if (larguraNum(n.valor, pr) + (String(n.valor).startsWith('R$') ? 20 + medir('por mês', 35, 300) : 0) > cw) throw nao('Vagas', 'valor', pr);
    });
    throw nao('Vagas', 'areas', 35);
  }
  return lamina({ corpo, semente, instituicoes: f.instituicoes });
}

// Bloco estreito (11 células): nível, vagas, valor com "por mês" ao lado e as áreas com o ícone books; null se o par vagas/valor não cabe.
const PARES = [[120, 68], [96, 56], [80, 48]];
function vagaCompacta(n, { bx, by, W, h, cx, cy, cw, ch, cor, rot, reais }, [pxV, pxR]) {
  const niv = limite('Vagas', 'nivel', rotulo({ x: cx, y: cy, txt: n.nivel, icone: 'graduation-cap', cor: rot }), cw);
  // Áreas ao lado do ícone, entrelinha 1,15 para caber cinco linhas.
  const mes = asc(35, 1.3, 300), ar = quebrar(n.areas, 35, 300, cw - 50);
  if (ar.some((l) => medir(l, 35, 300) > cw - 50)) throw nao('Vagas', 'areas', 35);
  const hPe = ar.length * 35 * 1.15;
  const larg = larguraNum(n.valor, pxR) + (reais ? 20 + medir('por mês', 35, 300) : 0);
  if (larguraNum(n.vagas, pxV) > cw || larg > cw) return null;
  const lin = aBase([asc(pxR, 0.72, 800), ...(reais ? [mes] : [])]), hV = pxV * 0.72, hM = hV + pxV / 4 + lin.h;
  const folga = ch - 42 - hM - hPe;
  if (folga < 0) return null;
  const ym = cy + 42 + folga / 2, yl = ym + hV + pxV / 4, yPe = cy + ch - hPe;
  return bloco({ x: bx, y: by, w: W, h, contorno: CORES.texto }) + niv.svg +
    num(cx, ym, pxV, n.vagas, cor) + num(cx, yl + lin.a - asc(pxR, 0.72, 800).a, pxR, n.valor, cor) +
    (reais ? texto({ x: cx + larguraNum(n.valor, pxR) + 20, y: yl + lin.a - mes.a, linhas: ['por mês'], px: 35, peso: 300, cor, entrelinha: 1.3 }) : '') +
    icone('books', cx, yPe + 3, 36, rot) + texto({ x: cx + 50, y: yPe, linhas: ar, px: 35, peso: 300, cor, entrelinha: 1.15 });
}

// Cronograma: trilho de quadrados, marcador por data, data em 800 e rótulo em 300 (sem ícone).
export function cronograma(f, semente) {
  const ds = f.datas, n = ds.length, passo = Math.min(6, Math.floor(24 / n)), h = passo - 1, px = n >= 7 ? 56 : 64;
  const ano0 = Number(ds[0][1].slice(0, 4)), fimT = Math.min(23, (n - 1) * passo + h / 2 + 0.5);
  let corpo = '';
  for (let y = 0; y < fimT; y++) corpo += `<rect x="110" y="${celula(0, y + 0.25)[1]}" width="20" height="20" rx="5" fill="${CORES.texto}"/>`;
  ds.forEach((d, i) => {
    const { txt, ano } = fmtData(d, ano0), [, ry] = celula(0, i * passo), [dx] = celula(3, 0), [lx] = celula(15, 0);
    const extra = [d[3], ano].filter(Boolean).join(' · '), ex = +(px * 0.55).toFixed(2);
    const larg = larguraNum(txt, px) + (extra ? medir(' ', ex, 300) + medir(extra, ex, 300) : 0);
    if (larg > 480) throw nao('Cronograma', 'datas', px);
    const [mx, my] = celula(0.5, i * passo + (h - 1) / 2), yt = ry + (h * 40 - px * 0.72) / 2;
    corpo += bloco({ x: mx, y: my, w: 40, h: 40, fundo: CORES.dest }) + num(dx, yt, px, txt, CORES.texto).replace('<text ', '<text data-data="1" ');
    if (extra) corpo += texto({ x: dx + larguraNum(txt, px) + medir(' ', ex, 300), y: yt + asc(px, 0.72, 800).a - asc(ex, 1, 300).a, linhas: [extra], px: ex, peso: 300, cor: CORES.texto, entrelinha: 1 });
    const ls = quebrar(d[0], 35, 300, 300);
    if (ls.length * 42 > passo * 40 || ls.some((l) => medir(l, 35, 300) > 300)) throw nao('Cronograma', 'datas', 35);
    corpo += texto({ x: lx, y: ry + (h * 40 - ls.length * 42) / 2, linhas: ls, px: 35, peso: 300, cor: CORES.dest, entrelinha: 1.2 });
  });
  return lamina({ corpo, semente, instituicoes: f.instituicoes });
}

// Etiqueta de contorno (3 px, canto 12) com ícone; devolve o SVG e a largura.
function etiqueta(x, y, txt) {
  const w = 3 + 18 + 36 + 10 + medir(txt, 30, 300) + 18 + 3;
  return { w, svg: `<rect x="${x + 1.5}" y="${y + 1.5}" width="${w - 3}" height="53" rx="10.5" fill="none" stroke="${CORES.texto}" stroke-width="3"/>` +
    icone('link-simple', x + 21, y + 10, 36, CORES.texto) +
    texto({ x: x + 21 + 36 + 10, y: y + 10, linhas: [txt], px: 30, peso: 300, cor: CORES.texto, entrelinha: 1.2 }) };
}

// Inscrição: título preso na base de uma caixa 23 × 6, etiqueta "links na bio" à direita do título e passos numerados, cada um com fio no topo.
export function inscricao(f, semente) {
  const W = 740, X = celula(4.5, 0)[0], y0 = 6.5;
  const passos = [
    { rot: f.inscricao.como || 'Inscreva-se', ic: 'link-simple', campo: 'inscricao.url', txt: f.inscricao.url },
    { rot: 'Anexe', ic: 'list-checks', campo: 'documentos', docs: f.documentos },
    { rot: 'Leia o edital na íntegra', ic: 'file-text', campo: 'edital', txt: f.edital },
    f.contato && { rot: 'Dúvidas', ic: 'envelope-simple', campo: 'contato', txt: f.contato },
  ].filter(Boolean);
  limite('Inscrição', 'inscricao.como', rotulo({ x: 0, y: 0, txt: passos[0].rot, icone: 'link-simple', cor: CORES.dest }), W);
  // Medida real de cada passo: rótulo 42 + 8 + conteúdo.
  for (const p of passos) {
    if (p.docs) {
      p.linhas = p.docs.map((d) => quebrar(d, 35, 300, W - 40));
      if (p.linhas.flat().some((l) => medir(l, 35, 300) > W - 40)) throw nao('Inscrição', p.campo, 35);
      p.nat = 50 + p.linhas.flat().length * 45.5;
    } else {
      p.t = caber({ txt: p.txt, passos: [56, 48, 40, 35], peso: 800, largura: W, altura: Infinity, entrelinha: 1, umaLinha: true });
      if (!p.t) throw nao('Inscrição', p.campo, 35);
      p.nat = 50 + p.t.px;
    }
  }
  // Passos iguais (23 − 6,5 células ÷ k); se algum não cabe, alturas pelo conteúdo e a folga dividida.
  const total = (23 - y0) * 40, k = passos.length, igual = total / k, folga = total - passos.reduce((a, p) => a + p.nat + 20, 0);
  if (passos.some((p) => p.nat + 20 > igual)) {
    if (folga < 0) throw nao('Inscrição', passos.reduce((a, p) => (p.nat > a.nat ? p : a)).campo, 35);
    passos.forEach((p) => { p.alt = p.nat + 20 + folga / k; });
  } else passos.forEach((p) => { p.alt = igual; });
  const [, topo] = celula(0, 0), tag = etiqueta(0, topo, 'links na bio');
  let corpo = texto({ x: 80, y: celula(0, 6)[1] - 220, linhas: ['Como se', 'inscrever'], px: 110, peso: 800, cor: CORES.texto, entrelinha: 1, espaco: -0.01 }) +
    etiqueta(1000 - tag.w, topo, 'links na bio').svg;
  let sy = celula(0, y0)[1];
  passos.forEach((p, i) => {
    const ty = sy + 20, vy = ty + 42 + 8;
    corpo += fio(80, sy, 920, CORES.texto) + num(80, ty, 96, String(i + 1).padStart(2, '0'), CORES.dest) +
      rotulo({ x: X, y: ty, txt: p.rot, icone: p.ic, cor: CORES.dest }).svg;
    if (p.docs) {
      let y = vy;
      for (const ls of p.linhas) {
        corpo += quadradinho(X, y + 17.5, CORES.texto) + texto({ x: X + 40, y, linhas: ls, px: 35, peso: 300, cor: CORES.texto, entrelinha: 1.3 });
        y += ls.length * 45.5;
      }
    } else corpo += texto({ x: X, y: vy, linhas: p.t.linhas, px: p.t.px, peso: 800, cor: CORES.texto, entrelinha: 1, espaco: -0.01 });
    sy += p.alt;
  });
  return lamina({ corpo, semente, instituicoes: f.instituicoes });
}
