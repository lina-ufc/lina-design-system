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
const FOTO_ORIGEM = '../../capitulos/imagem/img/exemplo.jpg';

// Opções do artefato (escolhidas nos controles ou na URL).
const OPCOES_PADRAO = { cor: 'por-categoria', foto: 'pontilhada', capa: 'a' };
let OPCOES = { ...OPCOES_PADRAO };

// Pares de cores: nomes de LinaPalette.COLORS. tinta = pontos da foto (sobre placa nata);
// textura = tom da textura de fundo (mesma família do fundo; texto passa contra os dois).
const PARES = {
  ferro:   { fundo: 'ferro', texto: 'creme', destaque: 'damasco', assinatura: 'creme', tinta: 'ferro', textura: 'ferro-fundo' },
  turquesa: { fundo: 'turquesa-fundo', texto: 'creme', destaque: 'damasco', assinatura: 'creme', tinta: 'turquesa-fundo', textura: 'turquesa-tinta' },
  creme:   { fundo: 'creme', texto: 'umbro', destaque: 'ferro', assinatura: 'ferro', tinta: 'umbro', textura: 'damasco' },
  areia:   { fundo: 'areia', texto: 'umbro', destaque: 'ferro', assinatura: 'ferro', tinta: 'umbro', textura: 'fio-forte' },
  damasco: { fundo: 'damasco', texto: 'umbro', destaque: 'turquesa-fundo', assinatura: 'umbro', tinta: 'turquesa-fundo', textura: 'creme' },
  vinho:   { fundo: 'ferro-fundo', texto: 'creme', destaque: 'areia', assinatura: 'creme', tinta: 'ferro-fundo', textura: 'ferro' },
};
// 'por-categoria': um par fixo por categoria, em todas as lâminas dela.
const PAR_CATEGORIA = { eventos: 'ferro', bolsas: 'turquesa', noticias: 'creme', producao: 'areia', projetos: 'damasco', defesas: 'vinho' };
// 'ritmo': o fundo alterna nesta sequência, lâmina a lâmina, começando pela posição da categoria.
const RITMO = ['ferro', 'creme', 'turquesa'];
// 'ritmo': forma própria de cada categoria, desenhada por células (blocos [x, y, tamanho] em unidades de meia célula).
const FORMAS = {
  eventos: [[0, 0, 2], [2, 0, 2], [0, 2, 2]],
  bolsas: [[0, 0, 2], [0, 2, 2], [2, 2, 2]],
  noticias: [[0, 0, 2], [2, 0, 2], [4, 0, 2]],
  producao: [[0, 0, 2], [2, 2, 2]],
  projetos: [[0, 0, 2], [0, 2, 2], [0, 4, 2]],
  defesas: [[0, 0, 2], [2, 0, 2], [0, 2, 2], [2, 2, 2]],
};
const UNIDADE_FORMA = 16; // px por unidade (célula = 32 px)

const ehCapa = (tipo) => tipo.startsWith('capa');

function parDe(catId, idx, opcoes) {
  const i = Object.keys(CATEGORIAS).indexOf(catId);
  return PARES[opcoes.cor === 'ritmo' ? RITMO[(i + idx) % RITMO.length] : PAR_CATEGORIA[catId]];
}

const LOGOS = '../../assets/logos-institutions';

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
  bolsas: {
    nome: 'Bolsas',
    tag: '#BOLSAS',
    laminas: [
      { tipo: 'capa-bolsa', campos: {
        sigla: 'PIBIC 2027',
        titulo: 'Bolsas de iniciação científica em modelagem da informação',
        datas: [
          'Inscrições: 3 a 21 de fevereiro',
          'Entrevistas: 24 a 26 de fevereiro',
          'Resultado: 2 de março',
        ],
      } },
      { tipo: 'vagas', campos: {
        titulo: 'Vagas e requisitos',
        destaque: '4 vagas',
        detalhe: 'Bolsa de R$ 700 por mês, 20 horas semanais, por 12 meses.',
        itens: [
          'Estar matriculado em curso de graduação da UFC',
          'Ter cursado ao menos o 3º semestre',
          'Disponibilidade de 20 horas por semana',
          'Currículo Lattes atualizado',
        ],
      } },
      { tipo: 'programacao', campos: {
        titulo: 'Cronograma',
        itens: [
          { hora: '03/02', atividade: 'Abertura das inscrições' },
          { hora: '21/02', atividade: 'Encerramento das inscrições' },
          { hora: '24/02', atividade: 'Entrevistas com as candidatas e os candidatos' },
          { hora: '02/03', atividade: 'Divulgação do resultado' },
          { hora: '09/03', atividade: 'Início das atividades' },
        ],
      } },
      { tipo: 'fechamento', campos: {
        chamada: 'Leia o edital e inscreva-se',
        detalhe: 'Envie a documentação pelo SIGAA até 21 de fevereiro.',
        link: 'lina.ufc.br/edital-pibic-2027',
      } },
    ],
  },
  noticias: {
    nome: 'Notícias',
    tag: '#NOTÍCIAS',
    laminas: [
      { tipo: 'capa-noticia', campos: {
        titulo: 'LInA abre plataforma de mapas colaborativos da cidade',
      } },
      { tipo: 'texto', campos: {
        linhas: 15,
        texto: 'O Laboratório de Modelagem da Informação colocou no ar, nesta semana, uma plataforma aberta para reunir mapas feitos por moradores, estudantes e pesquisadoras. O objetivo é transformar dados dispersos em uma base comum, consultável por qualquer pessoa.\n\nA plataforma nasceu de dois anos de oficinas em bairros de Fortaleza. Em cada encontro, os participantes marcaram no mapa o que importa no cotidiano: pontos de alagamento, calçadas interrompidas, praças e antigos edifícios que merecem proteção.\n\nTodo o conteúdo fica disponível em formatos abertos, com descrição de origem e data de coleta. Quem baixar os dados sabe de onde vieram, quem os coletou e em que momento.',
      } },
      { tipo: 'texto', campos: {
        linhas: 16,
        texto: 'Segundo a equipe, a ideia é que a plataforma seja um instrumento de trabalho, e não apenas um acervo. Prefeituras, associações de bairro e grupos de pesquisa poderão sobrepor os mapas às próprias bases e comparar resultados ao longo do tempo.\n\nA primeira versão reúne 1.200 pontos cadastrados em oito bairros. Novos territórios serão incluídos a cada semestre, conforme o interesse das comunidades e a disponibilidade de oficinas.\n\nQuem quiser colaborar pode enviar contribuições pelo formulário do site ou participar das próximas oficinas, abertas ao público e gratuitas. As datas são divulgadas nas redes do laboratório e no site da plataforma, com pelo menos duas semanas de antecedência.',
      } },
      { tipo: 'imagem', campos: {
        legenda: 'Participantes da oficina de mapeamento colaborativo, realizada no Campus do Pici em novembro de 2026.',
      } },
      { tipo: 'citacao', campos: {
        texto: '“Dado aberto só vale quando as pessoas conseguem usá-lo para decidir sobre o lugar onde vivem.”',
        autor: 'Helena Duarte Vasconcelos',
        cargo: 'Coordenadora do projeto',
      } },
      { tipo: 'fechamento', campos: {
        chamada: 'Leia a matéria completa',
        detalhe: 'Fonte: Assessoria de Comunicação do LInA, 12 de dezembro de 2026.',
        link: 'lina.ufc.br/noticias',
      } },
    ],
  },
  producao: {
    nome: 'Produção acadêmica',
    tag: '#PRODUÇÃO ACADÊMICA',
    laminas: [
      { tipo: 'capa-producao', campos: {
        tipo: 'Artigo em periódico',
        veiculo: 'Revista Brasileira de Informação Urbana, 2026',
        titulo: 'Ontologias para o patrimônio construído: uma abordagem por modelos de informação',
        autores: 'Helena D. Vasconcelos, Tiago B. Camelo, Marina A. Pontes e Rafael S. Lima',
      } },
      { tipo: 'texto', campos: {
        titulo: 'Resumo',
        linhas: 13,
        texto: 'O artigo propõe uma ontologia para descrever componentes de edifícios históricos em modelos de informação da construção. A proposta parte do levantamento de 42 edificações em Fortaleza e define classes e relações para materiais, técnicas construtivas e estados de conservação. A estrutura é compatível com os formatos abertos usados na indústria da construção.\n\nA validação com seis especialistas mostrou que a estrutura proposta reduz ambiguidades na troca de dados entre equipes de restauro e de planejamento urbano. Os autores discutem limites da proposta e indicam caminhos para estendê-la a outros tipos de patrimônio.',
      } },
      { tipo: 'imagem', campos: {
        legenda: 'Figura 1. Fachada de um dos edifícios do levantamento, usada na etapa de classificação dos componentes.',
      } },
      { tipo: 'fechamento', campos: {
        chamada: 'Leia o artigo completo',
        detalhe: 'Acesso aberto. Para citar, use o DOI.',
        link: 'doi.org/10.5555/rbiu.2026.014',
      } },
    ],
  },
  projetos: {
    nome: 'Projetos',
    tag: '#PROJETOS',
    laminas: [
      { tipo: 'capa-projeto', campos: {
        tipo: 'Projeto de pesquisa',
        titulo: 'Atlas digital do patrimônio construído cearense',
        coordenacao: 'Profa. Helena Duarte Vasconcelos',
      } },
      { tipo: 'texto', campos: {
        titulo: 'Sobre o projeto',
        linhas: 12,
        texto: 'O atlas reúne, em um único ambiente digital, modelos tridimensionais, fotografias e documentos de edificações históricas do Ceará.\n\nO trabalho combina levantamento em campo, digitalização a laser e modelagem da informação. Cada edifício recebe uma ficha aberta, com dados que podem ser reutilizados por escolas, órgãos de proteção e pesquisadores.\n\nO projeto tem duração de três anos e envolve estudantes de graduação e pós-graduação, com apoio de instituições parceiras.',
      } },
      { tipo: 'imagem', campos: {
        legenda: 'Levantamento em campo para o modelo digital de um sobrado do centro histórico.',
      } },
      { tipo: 'parceiros', campos: {
        titulo: 'Equipe e parceiros',
        rotulo: 'Equipe',
        equipe: 'Helena Duarte Vasconcelos\nTiago Bezerra Camelo\nMarina Alves Pontes\nRafael Sousa Lima',
        apoio: 'Realização e apoio',
        logos: [
          { src: `${LOGOS}/ufc/ufc-brasao1-horizontal-cor.svg`, alt: 'Universidade Federal do Ceará' },
          { src: `${LOGOS}/cnpq/cnpq-mcti-horizontal-cor.svg`, alt: 'CNPq e MCTI' },
        ],
      } },
      { tipo: 'fechamento', campos: {
        chamada: 'Conheça o projeto',
        detalhe: 'Acesse o atlas e explore os modelos publicados.',
        link: 'lina.ufc.br/projetos/atlas',
      } },
    ],
  },
  defesas: {
    nome: 'Defesas',
    tag: '#DEFESAS',
    laminas: [
      { tipo: 'capa-defesa', campos: {
        nivel: 'Defesa de doutorado',
        titulo: 'Modelagem da informação aplicada à conservação preventiva de edifícios históricos',
        candidato: 'Marina Alves Pontes',
        data: '27 de março de 2027, às 14h',
        local: 'Auditório do PPGAUD, Campus do Pici',
      } },
      { tipo: 'banca', campos: {
        titulo: 'Banca examinadora',
        membros: [
          { nome: 'Profa. Dra. Helena Duarte Vasconcelos', papel: 'Orientadora, UFC' },
          { nome: 'Prof. Dr. Tiago Bezerra Camelo', papel: 'Coorientador, UFC' },
          { nome: 'Profa. Dra. Beatriz Lemos Cavalcante', papel: 'Examinadora interna, UFC' },
          { nome: 'Prof. Dr. Antônio Carlos Ribeiro', papel: 'Examinador externo, UFPE' },
        ],
      } },
      { tipo: 'texto', campos: {
        titulo: 'Resumo',
        linhas: 12,
        texto: 'A tese investiga como modelos de informação podem apoiar a manutenção periódica de edifícios históricos, antes que o dano se instale.\n\nA pesquisa acompanhou doze edificações por dois anos, cruzando inspeções visuais, sensores de umidade e registros de intervenção. Os dados alimentaram um modelo que indica prioridades de manutenção por componente.\n\nOs resultados apontam redução de 30% no custo anual de reparos corretivos e indicam que a inspeção sistemática, mesmo simples, antecipa a maior parte dos problemas.',
      } },
      { tipo: 'fechamento', campos: {
        chamada: 'Assista à transmissão ao vivo',
        detalhe: '27 de março, às 14h. Não é preciso se inscrever.',
        link: 'lina.ufc.br/ao-vivo',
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
// auto: a altura segue o texto real, até o máximo de `linhas` (acima disso vaza e é acusado igual).
// O texto fica num div interno: sua altura é só linhas × entrelinha, sem o excesso dos glifos da Outfit.
function tx(papel, texto, { linhas = 1, peso = 500, cor, lh = 1.15, cls = '', auto = false, estilo = {} } = {}) {
  const px = TIPO[papel], alt = Math.round(px * lh);
  const e = no('div', `tx ${cls}`.trim(), {
    fontSize: `${px}px`, lineHeight: `${alt}px`, [auto ? 'maxHeight' : 'height']: `${linhas * alt}px`, fontWeight: peso, color: COLORS[cor], ...estilo,
  });
  e.dataset.papel = papel;
  e.append(no('div', 'tx-in', {}, texto));
  return e;
}

// Rótulo em caixa alta e subtítulo em destaque: repetidos em quase todo construtor.
const rot = (t, P, o = {}) => tx('rotulo', t.toUpperCase(), { peso: 800, cor: P.destaque, estilo: { letterSpacing: '.08em' }, ...o });
const sub = (t, P, o = {}) => tx('subtitulo', t, { peso: 800, lh: 1.1, cor: P.destaque, ...o });
const col = (gap, ...filhos) => no('div', '', { display: 'flex', flexDirection: 'column', gap: `${gap}px` }, ...filhos);

let IMG = null;            // ImageData da foto de exemplo, ou null (bloco de cor)
const FOTOS = new Map();   // tinta -> data URI da foto pontilhada
const TEXTURAS = new Map();

// Foto pontilhada nos tons do par: pontos na tinta, papel transparente (a placa nata aparece).
function fotoPontilhada(tinta) {
  if (!FOTOS.has(tinta)) {
    const svg = LinaImage.render(IMG, { mode: 'dither', detail: 0.5, tones: [tinta, tinta, 'none'], width: 420 });
    FOTOS.set(tinta, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  }
  return FOTOS.get(tinta);
}

// Textura LinaTexture como data URI; as duas cores formam par válido (render lança se não).
function textura(fundo, tom, w, h, seed) {
  const k = [fundo, tom, w, h, seed].join('|');
  if (!TEXTURAS.has(k)) {
    const svg = LinaTexture.render({ mode: 'field', seed, width: w, height: h, cells: Math.round(w / 30), colors: [fundo, tom], blank: 0.6 });
    TEXTURAS.set(k, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  }
  return TEXTURAS.get(k);
}

// Placa de foto (nata, borda fina). 'pontilhada': pontos na tinta do par; 'original': foto sem pontilhado (cover) com respiro.
// estilo: tamanho (retrato 420×525 por padrão). A foto cobre a placa (cover), nunca estica.
function foto(P, o, estilo = {}) {
  const placa = no('div', 'foto', { background: COLORS.nata, ...estilo });
  placa.dataset.fundo = 'nata';
  placa.dataset.ck = '';
  if (!IMG) { placa.style.background = COLORS.areia; return placa; }
  const orig = o.foto === 'original', p = orig ? 14 : 0;
  const img = no('img', 'foto-img', { left: `${p}px`, top: `${p}px`, width: `calc(100% - ${2 * p}px)`, height: `calc(100% - ${2 * p}px)` });
  img.src = orig ? FOTO_ORIGEM : fotoPontilhada(P.tinta);
  img.alt = 'Foto de exemplo';
  if (!orig) img.dataset.tinta = P.tinta;
  img.dataset.ck = '';
  placa.append(img);
  return placa;
}

// Mídia flexível no alto da capa 'a': foto, ou textura em bloco; com foto 'original' a textura já é o fundo da lâmina.
const FLEX = { flex: '1 1 0', minHeight: '0', width: 'auto', height: 'auto' };
function midia(P, o, usaFoto) {
  if (usaFoto) return foto(P, o, FLEX);
  if (o.foto === 'original') return no('div', '', FLEX);
  const b = no('div', 'bloco-textura', { ...FLEX, backgroundImage: `url("${textura(P.fundo, P.destaque, 920, 400, o.seed)}")` });
  b.dataset.ck = '';
  return b;
}

// Capa 'a': mídia no alto, dados, título no terço inferior. Capa 'b': título no alto, dados (ou b) embaixo.
const capa = (o, { titulo, dados, midia, b }) =>
  (o.capa === 'a' ? [midia, dados, titulo] : [titulo, b ?? dados]).filter(Boolean);

// Placa clara: logos coloridos precisam de fundo claro. O texto sobre ela é conferido contra a placa.
function placaApoio(c) {
  const placa = no('div', 'placa', { background: COLORS.nata },
    rot(c.apoio, { destaque: 'umbro' }),
    no('div', 'logos', {}, ...c.logos.map((l) => {
      const i = no('img', 'logo');
      i.src = l.src; i.alt = l.alt; i.dataset.ck = '';
      return i;
    })));
  placa.dataset.fundo = 'nata';
  return placa;
}

// Cada construtor devolve os filhos de .miolo (c = campos, P = par de cores, o = opções).
const CONSTRUTORES = {
  capa: (c, P, o) => capa(o, {
    titulo: tx('titulo', c.nome, { auto: true, linhas: 3, peso: 800, lh: 1.1, cor: P.texto }),
    dados: col(28, tx('numero', c.data, { peso: 800, cor: P.destaque }), tx('texto', c.hora, { cor: P.texto }), tx('texto', c.local, { linhas: 2, cor: P.texto })),
    midia: midia(P, o, false),
  }),
  programacao: (c, P) => [
    sub(c.titulo, P),
    ...c.itens.map((i) => no('div', 'prog-linha', {},
      tx('texto', i.hora, { peso: 800, cor: P.destaque, cls: 'hora' }),
      tx('texto', i.atividade, { linhas: 2, cor: P.texto, cls: 'atividade' }))),
  ],
  palestrante: (c, P, o) => [
    no('div', 'pal-topo', {}, foto(P, o),
      no('div', 'quem', {},
        rot(c.rotulo, P, { linhas: 2 }),
        tx('chamada', c.nome, { peso: 800, lh: 1.1, linhas: 3, cor: P.texto }),
        tx('nomes', c.cargo, { linhas: 3, cor: P.destaque }))),
    tx('corpo', c.bio, { linhas: 8, cor: P.texto, lh: 1.2 }),
  ],
  'capa-bolsa': (c, P, o) => capa(o, {
    titulo: col(28, sub(c.sigla, P), tx('titulo', c.titulo, { auto: true, linhas: 4, peso: 800, lh: 1.1, cor: P.texto })),
    dados: col(20, rot('Datas-chave', P), ...c.datas.map((d) => tx('texto', d, { cor: P.texto }))),
    midia: midia(P, o, false),
  }),
  vagas: (c, P) => [
    sub(c.titulo, P),
    tx('numero', c.destaque, { peso: 800, cor: P.texto }),
    tx('texto', c.detalhe, { linhas: 2, cor: P.destaque }),
    ...c.itens.map((i) => tx('texto', i, { cor: P.texto })),
  ],
  'capa-noticia': (c, P, o) => capa(o, {
    titulo: tx('titulo', c.titulo, { auto: true, linhas: 3, peso: 800, lh: 1.1, cor: P.texto }),
    midia: midia(P, o, true),
    b: foto(P, o, { width: '920px', height: '575px' }),
  }),
  texto: (c, P) => [
    ...(c.titulo ? [sub(c.titulo, P)] : []),
    tx('corpoMax', c.texto, { linhas: c.linhas, lh: 1.35, cor: P.texto, estilo: { whiteSpace: 'pre-line' } }),
  ],
  imagem: (c, P, o) => [
    foto(P, o, { width: '920px', height: '690px' }),
    tx('corpo', c.legenda, { linhas: 3, lh: 1.3, cor: P.texto }),
  ],
  citacao: (c, P) => [
    tx('subtitulo', c.texto, { linhas: 5, peso: 800, lh: 1.15, cor: P.texto }),
    col(4, tx('nomes', c.autor, { peso: 800, cor: P.destaque }), tx('nomes', c.cargo, { peso: 300, cor: P.texto })),
  ],
  'capa-producao': (c, P, o) => capa(o, {
    titulo: col(16, rot(c.tipo, P), tx('titulo', c.titulo, { auto: true, linhas: 5, peso: 800, lh: 1.1, cor: P.texto })),
    dados: col(16, tx('texto', c.veiculo, { linhas: 2, cor: P.texto }), tx('nomes', c.autores, { linhas: 3, cor: P.destaque })),
    midia: midia(P, o, false),
  }),
  'capa-projeto': (c, P, o) => capa(o, {
    titulo: col(16, rot(c.tipo, P), tx('titulo', c.titulo, { auto: true, linhas: 4, peso: 800, lh: 1.1, cor: P.texto })),
    dados: col(12, rot('Coordenação', P), tx('chamada', c.coordenacao, { peso: 800, lh: 1.1, linhas: 2, cor: P.texto })),
    midia: midia(P, o, true),
  }),
  parceiros: (c, P) => [
    sub(c.titulo, P),
    col(12, rot(c.rotulo, P), tx('texto', c.equipe, { linhas: 4, lh: 1.4, cor: P.texto, estilo: { whiteSpace: 'pre-line' } })),
    placaApoio(c),
  ],
  'capa-defesa': (c, P, o) => capa(o, {
    titulo: col(20, rot(c.nivel, P), tx('titulo', c.titulo, { auto: true, linhas: 5, peso: 800, lh: 1.1, cor: P.texto })),
    dados: col(16, tx('chamada', c.candidato, { peso: 800, lh: 1.1, cor: P.destaque }), tx('texto', c.data, { cor: P.texto }), tx('texto', c.local, { linhas: 2, cor: P.texto })),
    midia: midia(P, o, false),
  }),
  banca: (c, P) => [
    sub(c.titulo, P),
    ...c.membros.map((m) => col(4, tx('texto', m.nome, { peso: 800, cor: P.texto }), tx('nomes', m.papel, { peso: 300, cor: P.destaque }))),
  ],
  fechamento: (c, P) => [
    tx('subtitulo', c.chamada, { peso: 800, lh: 1.1, linhas: 2, cor: P.texto }),
    tx('chamada', c.detalhe, { peso: 300, linhas: 3, cor: P.destaque }),
    tx('chamada', c.link, { peso: 800, cor: P.texto }),
  ],
};

// Forma da categoria ('ritmo'): contorno LinaGeometry, no canto superior direito, na cor de destaque.
function forma(catId, P) {
  const blocos = FORMAS[catId], u = UNIDADE_FORMA;
  const { w, h } = LinaGeometry.blocksToBitmap(blocos);
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'forma');
  svg.setAttribute('viewBox', `0 0 ${w * u} ${h * u}`);
  Object.assign(svg.style, { left: `${1000 - w * u}px`, top: '80px', width: `${w * u}px`, height: `${h * u}px` });
  const d = document.createElementNS(NS, 'path');
  d.setAttribute('d', LinaGeometry.outlinePath(blocos, 0.5, u));
  d.setAttribute('fill', COLORS[P.destaque]);
  svg.append(d);
  svg.dataset.ck = ''; svg.dataset.cor = P.destaque;
  return svg;
}

// categoria: objeto de CATEGORIAS (ou seu id). opcoes: { escala = .3, par = {}, cor, foto, capa }
// (par sobrescreve as cores do tipo; o resto cai em OPCOES).
function montarLamina(categoria, lamina, opcoes = {}) {
  const catId = typeof categoria === 'string' ? categoria : Object.keys(CATEGORIAS).find((k) => CATEGORIAS[k] === categoria);
  const cat = CATEGORIAS[catId];
  const idx = cat.laminas.indexOf(lamina);
  const o = { ...OPCOES, ...opcoes, seed: 1 + Object.keys(CATEGORIAS).indexOf(catId) * 10 + idx };
  const P = { ...parDe(catId, idx, o), ...opcoes.par };
  const k = opcoes.escala ?? 0.3;
  const el = no('div', 'lamina', { background: COLORS[P.fundo], color: COLORS[P.texto], transform: `scale(${k})` });
  if (o.foto === 'original') {
    el.append(no('div', 'textura', { backgroundImage: `url("${textura(P.fundo, P.textura, W, H, o.seed)}")` }));
    el.dataset.textura = P.textura;
  }
  el.append(tx('rotulo', cat.tag, { peso: 800, cor: P.destaque, cls: 'tag' }),
    no('div', 'miolo', {}, ...CONSTRUTORES[lamina.tipo](lamina.campos, P, o)));
  if (o.cor === 'ritmo') el.append(forma(catId, P));
  el.dataset.tipo = lamina.tipo;
  el.dataset.categoria = cat.nome;
  el.dataset.fundo = P.fundo;
  const sig = no('img', 'sig');
  sig.src = `../../assets/logos/sand/lina-assinatura-pt-lateral-${P.assinatura}.svg`;
  sig.alt = 'LInA — Laboratório de Modelagem da Informação';
  sig.dataset.ck = '';
  sig.dataset.cor = P.assinatura;
  el.append(sig);
  // Guias (margem e corte 3:4): camada própria, escondida por padrão; ver .guias no CSS.
  el.append(no('div', 'guias', {},
    no('div', 'guia-margem', { inset: `${MARGEM}px` }),
    no('div', 'guia-corte', { left: `${CORTE_GRADE.x0}px`, width: `${CORTE_GRADE.x1 - CORTE_GRADE.x0}px` })));
  return no('div', 'moldura', { width: `${W * k}px`, height: `${H * k}px` }, el);
}

// Todas as categorias, cada uma numa faixa com título.
function renderizar(raiz = document.getElementById('laminas')) {
  raiz.replaceChildren(...Object.entries(CATEGORIAS).map(([id, cat]) =>
    no('section', 'categoria', {}, no('h2', '', {}, cat.nome),
      no('div', 'fileira', {}, ...cat.laminas.map((l) => montarLamina(id, l))))));
  renderizarPerfil();
}

// Simulação da grade do perfil: 390 px, 3 colunas, 1 px entre células, capa recortada em 3:4 centrado.
// Ordem de publicação plausível: a mais recente no topo à esquerda.
const PERFIL_ORDEM = ['noticias', 'eventos', 'bolsas', 'defesas', 'producao', 'projetos'];
const PERFIL_LARGURA = 390;
function renderizarPerfil(raiz = document.getElementById('perfil-grade')) {
  const largura = CORTE_GRADE.x1 - CORTE_GRADE.x0;
  const k = ((PERFIL_LARGURA - 2) / 3) / largura; // escala da lâmina dentro da célula
  raiz.replaceChildren(...PERFIL_ORDEM.map((id) => {
    const m = montarLamina(id, CATEGORIAS[id].laminas[0], { escala: k });
    m.style.marginLeft = `${-CORTE_GRADE.x0 * k}px`;
    m.style.boxShadow = 'none';
    return no('div', 'celula', { height: `${H * k}px` }, m);
  }));
}

// Foto de exemplo: retrato neutro do repositório; guarda os pixels para o filtro pontilhado de cada tinta.
async function prepararFoto() {
  try {
    const img = new Image();
    img.src = FOTO_ORIGEM;
    await img.decode();
    const w = 400, h = Math.round((w * img.naturalHeight) / img.naturalWidth);
    const cv = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const cx = cv.getContext('2d');
    cx.drawImage(img, 0, 0, w, h);
    IMG = cx.getImageData(0, 0, w, h);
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

  const cont = {};
  document.querySelectorAll('#laminas .lamina').forEach((lam) => {
    const n = cont[lam.dataset.categoria] = (cont[lam.dataset.categoria] ?? 0) + 1;
    const nome = `${lam.dataset.categoria}/${n} ${lam.dataset.tipo}`;
    const falha = (regra, detalhe) => erros.push({ lamina: nome, regra, detalhe });
    const L = lam.getBoundingClientRect(), k = L.width / W;
    const caixa = (e) => {
      const r = e.getBoundingClientRect();
      return { x0: (r.left - L.left) / k, x1: (r.right - L.left) / k, y0: (r.top - L.top) / k, y1: (r.bottom - L.top) / k };
    };
    const t = 0.5; // tolerância de arredondamento, px
    // Fundo = o da placa/foto que contém o elemento, senão o da lâmina.
    const corPar = (alvo, cor, el) => {
      const placa = el.closest('[data-fundo]');
      // Sem placa, o texto também fica sobre a textura de fundo da lâmina.
      const fundos = placa === lam && lam.dataset.textura ? [placa.dataset.fundo, lam.dataset.textura] : [placa.dataset.fundo];
      for (const f of fundos) {
        const r = LinaPalette.check([f, cor]);
        if (!r.ok) falha('par', `${alvo}: ${r.reason}`);
      }
    };

    lam.querySelectorAll('.tx, [data-ck]').forEach((e) => {
      const c = caixa(e);
      const alvo = e.classList.contains('tx') ? `"${e.textContent.slice(0, 24)}"` : e.getAttribute('class');
      if (c.x0 < MARGEM - t || c.x1 > W - MARGEM + t || c.y0 < MARGEM - t || c.y1 > H - MARGEM + t)
        falha('margem', `${alvo} em x ${Math.round(c.x0)}–${Math.round(c.x1)}, y ${Math.round(c.y0)}–${Math.round(c.y1)}; margem ${MARGEM}.`);
      if (ehCapa(lam.dataset.tipo) && (e.dataset.papel === 'titulo' || e.classList.contains('sig')) &&
          (c.x0 < CORTE_GRADE.x0 - t || c.x1 > CORTE_GRADE.x1 + t))
        falha('corte', `${alvo} sai de x ${CORTE_GRADE.x0}–${CORTE_GRADE.x1} (corte 3:4 da grade).`);

      if (e.dataset.cor) corPar(alvo, e.dataset.cor, e);
      if (e.dataset.tinta) corPar(alvo, e.dataset.tinta, e);
      // Imagem sem object-fit (fill) precisa ter a proporção da caixa; com cover/contain não distorce.
      if (e.tagName === 'IMG' && e.naturalWidth && getComputedStyle(e).objectFit === 'fill' &&
          Math.abs(e.naturalWidth / e.naturalHeight / ((c.x1 - c.x0) / (c.y1 - c.y0)) - 1) > 0.01)
        falha('distorcao', `${alvo}: ${e.naturalWidth}×${e.naturalHeight} esticada em caixa ${Math.round(c.x1 - c.x0)}×${Math.round(c.y1 - c.y0)}.`);
      if (!e.classList.contains('tx')) return;

      const cs = getComputedStyle(e), fs = parseFloat(cs.fontSize);
      if (fs < 23) falha('corpo', `${alvo}: ${fs}px, mínimo 23.`);
      else if (!Object.values(TIPO).includes(fs)) falha('escala', `${alvo}: ${fs}px fora de TIPO.`);
      if (!/^"?Outfit/.test(cs.fontFamily) || cs.fontStyle !== 'normal') falha('fonte', `${alvo}: ${cs.fontFamily}, ${cs.fontStyle}.`);
      const nomeCor = nomeDaCor(cs.color);
      if (!nomeCor) falha('cor', `${alvo}: ${cs.color} fora da paleta.`);
      else corPar(alvo, nomeCor, e);
      const dentro = e.firstElementChild;
      if (dentro.offsetHeight > e.clientHeight + 1 || dentro.scrollWidth > e.clientWidth + 1)
        falha('estouro', `${alvo}: texto ${dentro.scrollWidth}×${dentro.offsetHeight} em caixa ${e.clientWidth}×${e.clientHeight}.`);
    });
  });
  return erros;
};

// Re-renderiza com as opções dadas e re-roda a autochecagem; o resultado vai para #estado e para conferirLaminas().
// Erro vai para #estado. Chamadas concorrentes (cliques rápidos): só a última escreve o resultado.
let GERACAO = 0;
window.renderizarCom = async function renderizarCom(opcoes = {}) {
  const minha = ++GERACAO;
  const estado = document.getElementById('estado');
  try {
    OPCOES = { ...OPCOES_PADRAO, ...opcoes };
    renderizar();
    const erros = await conferirLaminas();
    if (minha !== GERACAO) return;
    estado.textContent = erros.length ? `Autochecagem: ${erros.length} problema(s). ${erros.map((e) => `${e.lamina} [${e.regra}] ${e.detalhe}`).join(' | ')}` : 'Autochecagem: tudo certo.';
    estado.classList.toggle('erro', erros.length > 0);
  } catch (e) {
    if (minha === GERACAO) {
      estado.textContent = `Erro ao montar as lâminas: ${e.message}`;
      estado.classList.add('erro');
    }
    throw e;
  }
};

const GRUPOS = {
  cor: { rotulo: 'Cor', valores: { 'por-categoria': 'Por categoria', ritmo: 'Ritmo' } },
  foto: { rotulo: 'Foto', valores: { pontilhada: 'Pontilhada', original: 'Original' } },
  capa: { rotulo: 'Capa', valores: { a: 'A: título embaixo', b: 'B: título no alto' } },
};

// Controles no topo; o estado vive na URL (?cor=ritmo&foto=original&capa=b).
function controles() {
  const url = new URLSearchParams(location.search);
  const opcoes = Object.fromEntries(Object.entries(GRUPOS).map(([g, { valores }]) =>
    [g, Object.hasOwn(valores, url.get(g)) ? url.get(g) : OPCOES_PADRAO[g]]));
  const form = document.getElementById('controles');
  form.replaceChildren(...Object.entries(GRUPOS).map(([g, { rotulo, valores }]) =>
    no('fieldset', '', {}, no('legend', '', {}, rotulo), ...Object.entries(valores).map(([v, nome]) => {
      const r = no('input'); r.type = 'radio'; r.name = g; r.value = v; r.checked = opcoes[g] === v;
      return no('label', '', {}, r, nome);
    }))));
  form.addEventListener('change', () => {
    const novo = Object.fromEntries(Object.keys(GRUPOS).map((g) => [g, form.elements[g].value]));
    history.replaceState(null, '', `?${new URLSearchParams(novo)}`);
    renderizarCom(novo).catch(() => {}); // erro já está em #estado
  });
  // Sobreposição de margens: só classe no body, não passa pela URL nem re-renderiza.
  const guias = no('input'); guias.type = 'checkbox';
  guias.addEventListener('change', () => document.body.classList.toggle('mostrar-guias', guias.checked));
  form.append(no('label', '', {}, guias, 'Mostrar margens'));
  return opcoes;
}

async function iniciar() {
  try {
    await prepararFoto();
    await renderizarCom(controles());
  } catch (e) {
    // renderizarCom já escreve o próprio erro; este cobre falha síncrona em controles().
    const estado = document.getElementById('estado');
    estado.textContent = `Erro ao iniciar: ${e.message}`;
    estado.classList.add('erro');
  }
}
iniciar();
