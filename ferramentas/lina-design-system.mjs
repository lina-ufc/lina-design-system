#!/usr/bin/env node
// lina-design-system <subcomando> [args]: despacho dos subcomandos do plugin.
import { acharPrograma, acharPython, acharSoffice, instalacao, instalacaoJunta, rodar } from './_ambiente.mjs';
import { fail } from './_carregar.mjs';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { catalogoLayouts, gerarDeck } from './_deck.mjs';
import { listarComponentes } from './_componentes.mjs';
import { gerarDocumento } from './_documento.mjs';
import { conferir } from './_conferir.mjs';
import { CATEGORIAS, conferirPost, gerarPost } from './_post.mjs';
import { agenteDetectado, avisoDiario, compararVersoes, mensagemAtualizacao, versaoInstalada, versaoPublicada } from './_versao.mjs';

const AJUDA_AMBIENTE = `lina-design-system ambiente

Confere os programas que o plugin usa (Node, Python 3, LibreOffice, Git; opcionais
wordcraft-cli e pdftoppm) e mostra o comando de instalação do que falta.
Sai com 0 se tudo obrigatório existe, 2 se não.
`;

function ambiente() {
  const python = acharPython();
  const versao = (cmd, args) => rodar(cmd, args).stdout.trim().split('\n')[0];
  const obrigatorios = [
    ['Node', 'node', process.version],
    ['Python 3', 'python', python && versao(python.cmd, [...python.args, '--version'])],
    ['LibreOffice', 'libreoffice', acharSoffice()],
    ['Git', 'git', acharPrograma('git')],
  ];
  const opcionais = [['wordcraft-cli', acharPrograma('wordcraft-cli')], ['pdftoppm', acharPrograma('pdftoppm')]];
  const faltam = [];
  for (const [nome, chave, achou] of obrigatorios) {
    process.stdout.write(`${nome}: ${achou ? `ok (${achou})` : 'falta'}\n`);
    if (!achou) faltam.push(chave);
  }
  for (const [nome, achou] of opcionais) process.stdout.write(`${nome} (opcional): ${achou ? 'ok' : 'falta'}\n`);
  for (const chave of faltam) process.stdout.write(`Instalar ${chave}: ${instalacao(chave)}\n`);
  if (process.platform === 'win32' && faltam.length > 1)
    process.stdout.write(`Tudo de uma vez: ${instalacaoJunta(faltam)}\n`);
  process.exitCode = faltam.length ? 2 : 0;
}

const AJUDA_LAYOUTS = `lina-design-system layouts [--formato tabela|json]

Lista os layouts do template de apresentação: nome, faixa de itens (com unidade) e
espaços a preencher. Lido do gerador, nunca fica desatualizado.
`;

function layouts(args) {
  const i = args.indexOf('--formato');
  const formato = i < 0 ? 'tabela' : args[i + 1];
  if (!['tabela', 'json'].includes(formato)) fail(`--formato aceita tabela ou json, veio "${formato ?? ''}".`);
  const cat = catalogoLayouts();
  if (formato === 'json') return process.stdout.write(`${JSON.stringify(cat, null, 2)}\n`);
  const larg = Math.max(...cat.map((l) => l.nome.length));
  const faixa = (l) => (l.faixa ? `${l.faixa[0]}–${l.faixa[1]} ${l.unidade}` : '');
  const lf = Math.max(...cat.map((l) => faixa(l).length));
  for (const l of cat) process.stdout.write(`${l.nome.padEnd(larg)}  ${faixa(l).padEnd(lf)}  ${l.espacos.join(', ')}\n`);
}

const AJUDA_COMPONENTES = `lina-design-system componentes [--formato texto|json]

Lista os componentes do deck (comp.*) com as regras das páginas do site: regra, faça,
não faça e como pedir no slide, no Word e no LaTeX. Lido do gerador e do site.
`;

function componentes(args) {
  const i = args.indexOf('--formato');
  const formato = i < 0 ? 'texto' : args[i + 1];
  if (!['texto', 'json'].includes(formato)) fail(`--formato aceita texto ou json, veio "${formato ?? ''}".`);
  const r = listarComponentes();
  if (formato === 'json') return process.stdout.write(`${JSON.stringify(r, null, 2)}\n`);
  const POR = { slide: 'Slide', word: 'Word', latex: 'LaTeX' };
  for (const c of r.componentes) {
    const l = [`${c.titulo}${c.comp.length ? ` (${c.comp.map((n) => `comp.${n}`).join(', ')})` : ''}`, `  Regra: ${c.regra}`];
    for (const t of c.faca) l.push(`  Faça: ${t}`);
    for (const t of c.naoFaca) l.push(`  Não faça: ${t}`);
    for (const [k, rot] of Object.entries(POR)) if (c.comoPedir[k]) l.push(`  Como pedir, ${rot}: ${c.comoPedir[k]}`);
    process.stdout.write(`${l.join('\n')}\n\n`);
  }
  if (r.semPagina.length) process.stdout.write(`Sem página no site: ${r.semPagina.join(', ')}\n`);
}

const AJUDA_INICIAR = `lina-design-system iniciar deck [nome]
lina-design-system iniciar documento [nome] --modelo relatorio|artigo|pop
lina-design-system iniciar post [nome] --categoria bolsas

deck: cria <nome>.deck.js na pasta atual (padrão: apresentacao.deck.js), um deck de seis
slides para editar. documento: cria <nome>.documento.js (padrão: documento.documento.js),
um documento do modelo escolhido para editar. post: cria <nome>.post.js (padrão: post.post.js),
um post de Instagram da categoria escolhida para editar. Não sobrescreve arquivo existente.
`;

const MODELOS_DOC = ['relatorio', 'artigo', 'pop'];
const exemplo = (arq) => fileURLToPath(new URL(`../exemplos/${arq}`, import.meta.url));

function iniciar(args) {
  let v;
  try { v = parseArgs({ args, allowPositionals: true, options: { modelo: { type: 'string' }, categoria: { type: 'string' } } }); }
  catch (e) { fail(`${e.message.replace(/\. To specify.*/, '')}. Veja: lina-design-system iniciar --help`); }
  const [tipo, nome] = v.positionals;
  if (!['deck', 'documento', 'post'].includes(tipo)) fail('use: lina-design-system iniciar deck [nome], iniciar documento [nome] --modelo relatorio|artigo|pop ou iniciar post [nome] --categoria bolsas');
  if (tipo === 'post') {
    const cat = v.values.categoria ?? 'bolsas';
    if (!Object.hasOwn(CATEGORIAS, cat)) fail(`categoria "${cat}" ainda não existe; disponível: ${Object.keys(CATEGORIAS).join(', ')}`);
    const destino = `${(nome ?? 'post').replace(/(\.post)?\.js$/, '')}.post.js`;
    if (existsSync(destino)) fail(`${destino} já existe. Escolha outro nome ou apague o arquivo.`);
    // A foto do exemplo é relativa a ele: na cópia vira caminho absoluto (barras normais, vale no Windows).
    const foto = exemplo('img/bolsas-capa.jpg').replaceAll('\\', '/').replaceAll("'", "\\'");
    writeFileSync(destino, readFileSync(exemplo(CATEGORIAS[cat]), 'utf8').replace("'img/bolsas-capa.jpg'", () => `'${foto}'`));
    return process.stdout.write(`Criado ${destino}. Próximo passo: lina-design-system post ${destino}\n`);
  }
  if (tipo === 'deck') {
    const destino = `${(nome ?? 'apresentacao').replace(/(\.deck)?\.js$/, '')}.deck.js`;
    if (existsSync(destino)) fail(`${destino} já existe. Escolha outro nome ou apague o arquivo.`);
    copyFileSync(exemplo('deck-minimo.js'), destino);
    return process.stdout.write(`Criado ${destino}. Próximo passo: lina-design-system deck ${destino}\n`);
  }
  const modelo = v.values.modelo;
  if (!MODELOS_DOC.includes(modelo)) fail('escolha o modelo com --modelo relatorio, artigo ou pop');
  const destino = `${(nome ?? 'documento').replace(/(\.documento)?\.js$/, '')}.documento.js`;
  if (existsSync(destino)) fail(`${destino} já existe. Escolha outro nome ou apague o arquivo.`);
  // __PLUGIN__ vira a raiz do plugin (barras normais, vale no Windows): a imagem do exemplo continua achável após a cópia.
  // Aspas simples escapadas: o exemplo guarda o caminho em string '...'.
  const raiz = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, '').replaceAll('\\', '/').replaceAll("'", "\\'");
  writeFileSync(destino, readFileSync(exemplo(`documento-${modelo}.js`), 'utf8').split('__PLUGIN__').join(raiz));
  process.stdout.write(`Criado ${destino}. Próximo passo: lina-design-system documento ${destino}\n`);
}

const AJUDA_DECK = `lina-design-system deck <arquivo> [--rodape TEXTO] [--saida PASTA]

Gera <nome>.pptx, <nome>-html/ (abre offline) e <nome>.pdf a partir do arquivo do deck,
na pasta atual ou em --saida. Imagem distorcida faz o comando falhar.
Precisa de Python 3 e LibreOffice (veja: lina-design-system ambiente).
`;

async function deck(args) {
  let v;
  try { v = parseArgs({ args, allowPositionals: true, options: { rodape: { type: 'string' }, saida: { type: 'string', default: '.' } } }); }
  catch (e) { fail(`${e.message.replace(/\. To specify.*/, '')}. Veja: lina-design-system deck --help`); }
  if (v.positionals.length !== 1) fail('use: lina-design-system deck <arquivo> [--rodape TEXTO] [--saida PASTA]');
  const r = await gerarDeck({ arquivo: v.positionals[0], saida: v.values.saida, rodape: v.values.rodape });
  process.stdout.write(`${r.pptx}\n${r.html}\n${r.pdf}\n`);
}

const AJUDA_DOCUMENTO = `lina-design-system documento <arquivo> [--saida PASTA]

Gera <nome>.docx e <nome>.pdf a partir do arquivo do documento (relatório, artigo ou POP),
na pasta atual ou em --saida. O PDF sai pelo wordcraft-cli ou, sem ele, pelo LibreOffice
(veja: lina-design-system ambiente).
`;

async function documento(args) {
  let v;
  try { v = parseArgs({ args, allowPositionals: true, options: { saida: { type: 'string', default: '.' } } }); }
  catch (e) { fail(`${e.message.replace(/\. To specify.*/, '')}. Veja: lina-design-system documento --help`); }
  if (v.positionals.length !== 1) fail('use: lina-design-system documento <arquivo> [--saida PASTA]');
  const r = await gerarDocumento({ arquivo: v.positionals[0], saida: v.values.saida });
  process.stdout.write(`${r.docx}\n${r.pdf}\n`);
}

const AJUDA_POST = `lina-design-system post <arquivo> [--saida PASTA]

Gera <nome>-post/ com as seis lâminas (01.png a 06.png, 1080 × 1350, e os SVG), legenda.txt
(legenda e texto alternativo) e semente.txt, na pasta atual ou em --saida. Sem "semente" no
arquivo, cada geração sorteia uma; com ela, o resultado se repete. Campo faltando ou texto
que não cabe faz o comando falhar, listando tudo.
`;

async function post(args) {
  let v;
  try { v = parseArgs({ args, allowPositionals: true, options: { saida: { type: 'string', default: '.' } } }); }
  catch (e) { fail(`${e.message.replace(/\. To specify.*/, '')}. Veja: lina-design-system post --help`); }
  if (v.positionals.length !== 1) fail('use: lina-design-system post <arquivo> [--saida PASTA]');
  const r = await gerarPost({ arquivo: v.positionals[0], saida: v.values.saida });
  process.stdout.write(`${r.pngs.join('\n')}\n`);
}

const AJUDA_CONFERIR = `lina-design-system conferir <arquivo> [--saida PASTA]

Confere um .pptx, .docx, .pdf ou .post.js: avisa de imagem distorcida (.pptx e .docx) e grava uma PNG
por página (50 dpi) numa pasta temporária ou em --saida; os caminhos saem um por linha.
Sai com 1 se achar problema. Páginas precisam de pdftoppm (veja: lina-design-system ambiente).
Em .post.js confere os campos e o encaixe do texto (PNG a 50 %), sem pdftoppm.
`;

async function conferirCmd(args) {
  let v;
  try { v = parseArgs({ args, allowPositionals: true, options: { saida: { type: 'string' } } }); }
  catch (e) { fail(`${e.message.replace(/\. To specify.*/, '')}. Veja: lina-design-system conferir --help`); }
  if (v.positionals.length !== 1) fail('use: lina-design-system conferir <arquivo> [--saida PASTA]');
  const r = await (v.positionals[0].endsWith('.post.js') ? conferirPost : conferir)(v.positionals[0], { saida: v.values.saida });
  const linhas = [...r.problemas.map((p) => `Problema: ${p}`), ...(r.aviso ? [r.aviso] : []), ...r.paginas];
  if (linhas.length) process.stdout.write(`${linhas.join('\n')}\n`);
  process.exitCode = r.problemas.length ? 1 : 0;
}

const AJUDA_VERSAO = `lina-design-system versao

Mostra a versão instalada e avisa se há uma nova publicada, com o comando para atualizar.
Sem rede, só diz que não conseguiu ver. Sai sempre com 0.
`;

async function versao() {
  const atual = versaoInstalada();
  const nova = await versaoPublicada();
  const linhas = [`lina-design-system ${atual}`];
  if (nova === null) linhas.push('não consegui ver a versão publicada (sem rede?)');
  else if (compararVersoes(nova, atual) > 0) linhas.push(...mensagemAtualizacao(nova, agenteDetectado()));
  else linhas.push('está na versão mais nova');
  process.stdout.write(`${linhas.join('\n')}\n`);
}

// cores, textura, imagem: repassam os argumentos à ferramenta (mesma pasta atual, mesmo código de saída).
const ferramenta = (arq) => fileURLToPath(new URL(`./${arq}`, import.meta.url));
// A ajuda é a linha "// Uso:" do topo da ferramenta, lida do arquivo, com o nome do comando no lugar do node.
const usoDe = (arq) => `${readFileSync(ferramenta(arq), 'utf8').match(/^\/\/ Uso: (.*)$/m)[1].replace(/^node ferramentas\/(\w+)\.mjs/, 'lina-design-system $1')}\n`;
function repassar(arq, fixos = []) {
  return (args) => { process.exitCode = spawnSync(process.execPath, [ferramenta(arq), ...fixos, ...args], { stdio: 'inherit' }).status ?? 1; };
}

// nome → { ajuda, rodar }.
const SUBCOMANDOS = {
  ambiente: { ajuda: AJUDA_AMBIENTE, rodar: ambiente },
  layouts: { ajuda: AJUDA_LAYOUTS, rodar: layouts },
  componentes: { ajuda: AJUDA_COMPONENTES, rodar: componentes },
  iniciar: { ajuda: AJUDA_INICIAR, rodar: iniciar },
  deck: { ajuda: AJUDA_DECK, rodar: deck },
  documento: { ajuda: AJUDA_DOCUMENTO, rodar: documento },
  post: { ajuda: AJUDA_POST, rodar: post },
  conferir: { ajuda: AJUDA_CONFERIR, rodar: conferirCmd },
  versao: { ajuda: AJUDA_VERSAO, rodar: versao },
  cores: { ajuda: 'lina-design-system cores\n\nLista as cores da paleta LINA (nomes aceitos em --colors e --tones).\n', rodar: repassar('textura.mjs', ['--list-colors']) },
  textura: { ajuda: usoDe('textura.mjs'), rodar: repassar('textura.mjs') },
  imagem: { ajuda: usoDe('imagem.mjs'), rodar: repassar('imagem.mjs') },
};

const AJUDA = `lina-design-system: ferramentas do plugin LINA Design System.

Roteiro de um deck:
  1. lina-design-system ambiente        confere os programas
  2. lina-design-system iniciar deck    cria o arquivo do deck
  3. edite o arquivo do deck
  4. lina-design-system deck <arquivo>  gera .pptx, pasta -html e .pdf
  5. lina-design-system conferir <arquivo>  PNG das páginas para olhar

Roteiro de um documento (relatório, artigo ou POP):
  1. lina-design-system ambiente
  2. lina-design-system iniciar documento --modelo relatorio|artigo|pop
  3. edite o arquivo do documento
  4. lina-design-system documento <arquivo>  gera .docx e .pdf
  5. lina-design-system conferir <arquivo>  PNG das páginas para olhar

Subcomandos:
${Object.keys(SUBCOMANDOS).map((n) => `  ${n}`).join('\n')}

Cada subcomando aceita --help.
`;

const [nome, ...resto] = process.argv.slice(2);
if (!nome || nome === '--help' || nome === '-h') process.stdout.write(AJUDA);
else if (!Object.hasOwn(SUBCOMANDOS, nome)) fail(`subcomando '${nome}' não existe. Veja lina-design-system --help`);
else if (resto.includes('--help')) process.stdout.write(SUBCOMANDOS[nome].ajuda);
else {
  // O aviso vem depois do subcomando: o spawnSync dele trava o laço e estouraria o tempo-limite da consulta.
  await SUBCOMANDOS[nome].rodar(resto);
  const linhas = nome === 'versao' || process.env.LINA_SEM_AVISO || process.exitCode === 2 ? [] : await avisoDiario();
  if (linhas.length) process.stderr.write(`\n${linhas.join('\n')}\n`);
}
