/* Protótipo do carrossel de Instagram LInA: lâminas 1080×1350 em HTML, com autochecagem.
   Contrato: TIPO, MARGEM, CORTE_GRADE, CATEGORIAS, montarLamina(), renderizar(), conferirLaminas(). */
'use strict';

const { COLORS } = LinaPalette;

const W = 1080, H = 1350;
// Escala de corpos (px a 1080 de largura). Nada abaixo de 23.
const TIPO = { titulo: 70, numero: 68, subtitulo: 63, chamada: 50, texto: 40, nomes: 35, corpo: 30, corpoMax: 33, rotulo: 30, nota: 23 };
const MARGEM = 80;
// Faixa que sobrevive ao corte 3:4 da grade do perfil.
const CORTE_GRADE = { x0: 34, x1: 1046 };
const FOTO_TINTA = 'ferro';
const FOTO_ORIGEM = '../../capitulos/imagem/img/exemplo.jpg';

const MIOLO = { fundo: 'creme', texto: 'umbro', destaque: 'ferro', assinatura: 'ferro' };
// Par de cores por tipo de lâmina: nomes de LinaPalette.COLORS.
const PAR = {
  capa: { fundo: 'ferro', texto: 'creme', destaque: 'damasco', assinatura: 'creme' },
  programacao: MIOLO,
  palestrante: MIOLO,
  fechamento: { fundo: 'umbro', texto: 'creme', destaque: 'areia', assinatura: 'creme' },
};

const CATEGORIAS = {
  eventos: {
    nome: 'Eventos',
    tag: '#EVENTOS',
    laminas: [
      { tipo: 'capa', campos: {
        nome: 'Seminário de Modelagem da Informação 2027',
        data: '14 a 16 de abril',
        hora: 'Das 9h às 18h',
        local: 'Auditório Central, Campus do Pici',
      } },
      { tipo: 'programacao', campos: {
        titulo: 'Programação',
        itens: [
          { hora: '09h00', atividade: 'Credenciamento e abertura' },
          { hora: '10h00', atividade: 'Conferência: informação e cidade' },
          { hora: '14h00', atividade: 'Oficina de modelagem paramétrica' },
          { hora: '16h30', atividade: 'Mesa: dados abertos no território' },
          { hora: '18h00', atividade: 'Encerramento e coquetel' },
        ],
      } },
      { tipo: 'palestrante', campos: {
        rotulo: 'Conferência de abertura',
        nome: 'Helena Duarte Vasconcelos',
        cargo: 'Professora, Arquitetura e Urbanismo',
        bio: 'Pesquisa modelos de informação da construção aplicados ao patrimônio. Coordena o grupo de modelagem urbana e publica sobre ontologias para o território.',
      } },
      { tipo: 'palestrante', campos: {
        rotulo: 'Mesa de encerramento',
        nome: 'Tiago Bezerra Camelo',
        cargo: 'Pesquisador, Ciência de Dados',
        bio: 'Trabalha com dados abertos municipais e mapas colaborativos. Atua na interface entre estatística espacial e planejamento urbano.',
      } },
      { tipo: 'fechamento', campos: {
        chamada: 'Inscreva-se até 31 de março',
        detalhe: 'Inscrições gratuitas, vagas limitadas a 300 pessoas.',
        link: 'lina.ufc.br/seminario2027',
      } },
    ],
  },
};

/* ---------- construção ---------- */

function no(tag, cls, estilo, ...filhos) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  Object.assign(e.style, estilo);
  e.append(...filhos);
  return e;
}

// Caixa de texto de altura fixa (linhas × entrelinha): o que passar vaza e a autochecagem acusa.
// O texto fica num div interno: sua altura é só linhas × entrelinha, sem o excesso dos glifos da Outfit.
function tx(papel, texto, { linhas = 1, peso = 500, cor, lh = 1.15, cls = '', estilo = {} } = {}) {
  const px = TIPO[papel], alt = Math.round(px * lh);
  const e = no('div', `tx ${cls}`.trim(), {
    fontSize: `${px}px`, lineHeight: `${alt}px`, height: `${linhas * alt}px`, fontWeight: peso, color: COLORS[cor], ...estilo,
  });
  e.dataset.papel = papel;
  e.append(no('div', 'tx-in', {}, texto));
  return e;
}

let FOTO = null; // data URI da foto pontilhada, ou null (bloco de cor)

function foto() {
  const e = FOTO ? no('img', 'foto') : no('div', 'foto', { background: COLORS.areia });
  if (FOTO) { e.src = FOTO; e.alt = 'Foto de exemplo'; e.dataset.tinta = FOTO_TINTA; }
  e.dataset.ck = '';
  return e;
}

// Cada construtor devolve os filhos de .miolo (c = campos, P = par de cores).
const CONSTRUTORES = {
  capa: (c, P) => [
    tx('titulo', c.nome, { linhas: 3, peso: 800, lh: 1.1, cor: P.texto }),
    no('div', '', { display: 'flex', flexDirection: 'column', gap: '28px' },
      tx('numero', c.data, { peso: 800, cor: P.destaque }),
      tx('texto', c.hora, { cor: P.texto }),
      tx('texto', c.local, { linhas: 2, cor: P.texto })),
  ],
  programacao: (c, P) => [
    tx('subtitulo', c.titulo, { peso: 800, lh: 1.1, cor: P.destaque }),
    ...c.itens.map((i) => no('div', 'prog-linha', {},
      tx('texto', i.hora, { peso: 800, cor: P.destaque, cls: 'hora' }),
      tx('texto', i.atividade, { linhas: 2, cor: P.texto, cls: 'atividade' }))),
  ],
  palestrante: (c, P) => [
    no('div', 'pal-topo', {}, foto(),
      no('div', 'quem', {},
        tx('rotulo', c.rotulo.toUpperCase(), { peso: 800, cor: P.destaque, linhas: 2, estilo: { letterSpacing: '.08em' } }),
        tx('chamada', c.nome, { peso: 800, lh: 1.1, linhas: 3, cor: P.texto }),
        tx('nomes', c.cargo, { linhas: 3, cor: P.destaque }))),
    tx('corpo', c.bio, { linhas: 8, cor: P.texto, lh: 1.2 }),
  ],
  fechamento: (c, P) => [
    tx('subtitulo', c.chamada, { peso: 800, lh: 1.1, linhas: 2, cor: P.texto }),
    tx('chamada', c.detalhe, { peso: 300, linhas: 3, cor: P.destaque }),
    tx('chamada', c.link, { peso: 800, cor: P.texto }),
  ],
};

// categoria: objeto de CATEGORIAS (ou seu id). opcoes: { escala = .3, par = {} } (par sobrescreve as cores do tipo).
function montarLamina(categoria, lamina, opcoes = {}) {
  const cat = typeof categoria === 'string' ? CATEGORIAS[categoria] : categoria;
  const P = { ...PAR[lamina.tipo], ...opcoes.par };
  const k = opcoes.escala ?? 0.3;
  const el = no('div', 'lamina', { background: COLORS[P.fundo], color: COLORS[P.texto], transform: `scale(${k})` },
    tx('rotulo', cat.tag, { peso: 800, cor: P.destaque, cls: 'tag' }),
    no('div', 'miolo', {}, ...CONSTRUTORES[lamina.tipo](lamina.campos, P)));
  el.dataset.tipo = lamina.tipo;
  el.dataset.categoria = cat.nome;
  el.dataset.fundo = P.fundo;
  const sig = no('img', 'sig');
  sig.src = `../../assets/logos/sand/lina-assinatura-pt-lateral-${P.assinatura}.svg`;
  sig.alt = 'LInA — Laboratório de Modelagem da Informação';
  sig.dataset.ck = '';
  sig.dataset.cor = P.assinatura;
  el.append(sig);
  return no('div', 'moldura', { width: `${W * k}px`, height: `${H * k}px` }, el);
}

function renderizar(raiz = document.getElementById('laminas')) {
  raiz.replaceChildren(...CATEGORIAS.eventos.laminas.map((l) => montarLamina('eventos', l)));
}

// Foto de exemplo: retrato neutro do repositório, filtro pontilhado do sistema.
async function prepararFoto() {
  try {
    const img = new Image();
    img.src = FOTO_ORIGEM;
    await img.decode();
    const w = 400, h = Math.round((w * img.naturalHeight) / img.naturalWidth);
    const cv = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const cx = cv.getContext('2d');
    cx.drawImage(img, 0, 0, w, h);
    const svg = LinaImage.render(cx.getImageData(0, 0, w, h),
      { mode: 'dither', detail: 0.5, tones: [FOTO_TINTA, FOTO_TINTA, 'none'], width: 420 });
    FOTO = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  } catch (e) {
    console.warn('foto de exemplo indisponível, usando bloco de cor:', e);
  }
}

/* ---------- autochecagem ---------- */

const PESOS = [300, 500, 800];
const NOME_POR_HEX = Object.fromEntries(Object.entries(COLORS).map(([n, h]) => [h.toLowerCase(), n]));
const nomeDaCor = (rgb) => {
  const [r, g, b] = rgb.match(/\d+(\.\d+)?/g).map(Number);
  return NOME_POR_HEX[`#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`];
};

// Lista vazia = tudo certo. Cada item: { lamina, regra, detalhe }.
window.conferirLaminas = async function conferirLaminas() {
  const erros = [];
  // Fonte ausente faria a medição mentir: espera carregar e acusa se Outfit faltar.
  const fontes = await Promise.all(PESOS.map((p) =>
    document.fonts.load(`${p} 30px Outfit`).then((f) => f.length > 0, () => false)));
  await document.fonts.ready;
  if (fontes.includes(false)) erros.push({ lamina: 'todas', regra: 'fonte', detalhe: 'Outfit não carregou em todos os pesos (300, 500, 800).' });

  document.querySelectorAll('.lamina').forEach((lam, i) => {
    const nome = `${lam.dataset.categoria}/${i + 1} ${lam.dataset.tipo}`;
    const falha = (regra, detalhe) => erros.push({ lamina: nome, regra, detalhe });
    const L = lam.getBoundingClientRect(), k = L.width / W;
    const caixa = (e) => {
      const r = e.getBoundingClientRect();
      return { x0: (r.left - L.left) / k, x1: (r.right - L.left) / k, y0: (r.top - L.top) / k, y1: (r.bottom - L.top) / k };
    };
    const t = 0.5; // tolerância de arredondamento, px
    const corPar = (alvo, cor) => {
      const r = LinaPalette.check([lam.dataset.fundo, cor]);
      if (!r.ok) falha('par', `${alvo}: ${r.reason}`);
    };

    lam.querySelectorAll('.tx, [data-ck]').forEach((e) => {
      const c = caixa(e);
      const alvo = e.classList.contains('tx') ? `"${e.textContent.slice(0, 24)}"` : e.className;
      if (c.x0 < MARGEM - t || c.x1 > W - MARGEM + t || c.y0 < MARGEM - t || c.y1 > H - MARGEM + t)
        falha('margem', `${alvo} em x ${Math.round(c.x0)}–${Math.round(c.x1)}, y ${Math.round(c.y0)}–${Math.round(c.y1)}; margem ${MARGEM}.`);
      if (lam.dataset.tipo === 'capa' && (e.dataset.papel === 'titulo' || e.classList.contains('sig')) &&
          (c.x0 < CORTE_GRADE.x0 - t || c.x1 > CORTE_GRADE.x1 + t))
        falha('corte', `${alvo} sai de x ${CORTE_GRADE.x0}–${CORTE_GRADE.x1} (corte 3:4 da grade).`);

      if (e.dataset.cor) corPar(alvo, e.dataset.cor);
      if (e.dataset.tinta) corPar(alvo, e.dataset.tinta);
      if (!e.classList.contains('tx')) return;

      const cs = getComputedStyle(e), fs = parseFloat(cs.fontSize);
      if (fs < 23) falha('corpo', `${alvo}: ${fs}px, mínimo 23.`);
      else if (!Object.values(TIPO).includes(fs)) falha('escala', `${alvo}: ${fs}px fora de TIPO.`);
      if (!/^"?Outfit/.test(cs.fontFamily) || cs.fontStyle !== 'normal') falha('fonte', `${alvo}: ${cs.fontFamily}, ${cs.fontStyle}.`);
      const nomeCor = nomeDaCor(cs.color);
      if (!nomeCor) falha('cor', `${alvo}: ${cs.color} fora da paleta.`);
      else corPar(alvo, nomeCor);
      const dentro = e.firstElementChild;
      if (dentro.offsetHeight > e.clientHeight + 1 || dentro.scrollWidth > e.clientWidth + 1)
        falha('estouro', `${alvo}: texto ${dentro.scrollWidth}×${dentro.offsetHeight} em caixa ${e.clientWidth}×${e.clientHeight}.`);
    });
  });
  return erros;
};

async function iniciar() {
  await prepararFoto();
  renderizar();
  const erros = await conferirLaminas();
  const estado = document.getElementById('estado');
  estado.textContent = erros.length ? `Autochecagem: ${erros.length} problema(s). ${erros.map((e) => `${e.lamina} [${e.regra}] ${e.detalhe}`).join(' | ')}` : 'Autochecagem: tudo certo.';
  estado.classList.toggle('erro', erros.length > 0);
}
iniciar();
