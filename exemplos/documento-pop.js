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
  conteudo: (p) => [
    p.secao('1 · Objetivo'), // título de seção
    p.paragrafo('Descreva em uma frase o que o procedimento garante. Texto fictício, só de modelo.'),
    p.secao('2 · Procedimento'),
    // passos: lista numerada; o número (01, 02...) sai sozinho.
    p.passos([
      'Confirme que o equipamento está carregado e calibrado.',
      'Posicione o equipamento na primeira estação e inicie a captura.',
      'Repita em cada estação, com sobreposição entre elas.',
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
  ],
};
