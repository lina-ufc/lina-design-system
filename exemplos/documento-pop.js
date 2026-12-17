// POP (procedimento operacional padrão) do LInA. Crie sua cópia com: lina-design-system iniciar documento --modelo pop
// O arquivo exporta três coisas: modelo, meta e conteudo.
module.exports = {
  // Modelo: 'relatorio', 'artigo' ou 'pop'.
  modelo: 'pop',

  // Capa e fim. Só `titulo` é obrigatório; parte ausente: a coluna ou o bloco some.
  // numero vai no cabeçalho e no rodapé; versao, só no rodapé (e só se houver numero). historico, relacionados e assinaturas formam o fim do documento.
  meta: {
    titulo: 'Registro de nuvens de pontos',
    rotulo: 'Procedimento operacional padrão',
    subtitulo: 'Para quem opera o escâner em campo', // opcional: uma linha sob o título
    numero: 'POP-07',
    versao: '1.0',
    responsavel: 'Coordenação técnica',
    aplicaSe: 'edifício · objeto',
    duracao: '≈ 4 h',
    historico: [
      { versao: '1.0', data: '11/2026', alteracao: 'Emissão inicial.' },
    ],
    relacionados: ['POP-03 Calibração do escâner'],
    assinaturas: {}, // {} deixa as três linhas em branco; { elaborado, revisado, aprovado } as preenche
  },

  // conteudo(p): devolve a lista de peças, na ordem em que aparecem. `p` tem as peças.
  conteudo: (p) => {
    // Troque pelo caminho da sua imagem, relativo a este arquivo (ex.: 'figuras/tela.png').
    const IMAGEM = '__PLUGIN__/templates/apresentacao/potx/trama-capa.png';
    return [
      p.secao('1 · Objetivo'), // "n · Nome": o número sai em mono ferro, com dois dígitos
      p.paragrafo('Descreva em uma frase o que o procedimento garante. Texto fictício, só de modelo.'),
      // cartao: caixa nata com título; corpo é texto ou lista de itens. Um por documento, para o que é preciso ter antes.
      p.cartao('Você vai precisar de', ['Equipamento carregado e calibrado.', 'Ficha de campo e mídia de cópia.']),
      p.secao('2 · Procedimento'),
      // passos: lista numerada; o número (01, 02...) sai sozinho. Texto entre crases sai em mono.
      // Item com figura: { texto, figura, legenda, largura }. A figura sai logo abaixo do passo; largura em px.
      p.passos([
        'Confirme que o equipamento está carregado e calibrado.',
        { texto: 'Posicione o equipamento na primeira estação e inicie a captura.', figura: IMAGEM, legenda: 'Tela de captura.', largura: 400 },
        'Repita em cada estação e salve como `AAAA-MM-DD_local_E01`.',
      ]),
      // atencao: caixa de aviso; o rótulo "Atenção." sai sozinho.
      p.atencao('Não mova o equipamento durante a captura.'),
      p.secao('3 · Parâmetros'),
      p.tabela({
        titulo: 'Parâmetros por escala', // numerada sozinha
        cab: ['Escala', 'Resolução', 'Sobreposição'],
        linhas: [['Objeto', '1 mm', '40%'], ['Edifício', '5 mm', '30%']],
        fonte: 'dados fictícios',
      }),
      p.nota('Nota: observação curta, em corpo menor.'),
    ];
  },
};
