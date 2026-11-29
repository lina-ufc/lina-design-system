// Artigo do LInA, em duas colunas. Crie sua cópia com: lina-design-system iniciar documento --modelo artigo
// O arquivo exporta três coisas: modelo, meta e conteudo.
module.exports = {
  // Modelo: 'relatorio', 'artigo' ou 'pop'.
  modelo: 'artigo',

  // Capa. Obrigatórios: `titulo` e `autores` (lista de { nome, afiliacao }, afiliações distintas até 9).
  // Opcionais: rotulo, resumo, palavrasChave, revista (cabeçalho da 1ª página), doi (rodapé), tituloCurto (cabeçalho).
  meta: {
    titulo: 'Título do artigo: subtítulo, se precisar',
    autores: [
      { nome: 'Nome Sobrenome', afiliacao: 'Universidade Federal do Ceará' },
      { nome: 'Nome Sobrenome', afiliacao: 'Instituição parceira' },
    ],
    rotulo: 'Artigo',
    resumo: 'Resumo em parágrafo único: objetivo, método, resultados e conclusão. Texto fictício, só de modelo.',
    palavrasChave: ['termo um', 'termo dois', 'termo três'],
    revista: 'Nome da revista · v. 1, n. 1',
    doi: '10.0000/0000',
    tituloCurto: 'Título curto',
  },

  // conteudo(p): devolve a lista de peças, na ordem em que aparecem. `p` tem as peças.
  conteudo: (p) => {
    // Troque pelo caminho da sua imagem, relativo a este arquivo (ex.: 'figuras/mapa.png').
    const IMAGEM = '__PLUGIN__/templates/apresentacao/potx/trama-capa.png';
    return [
      p.secao('1 · Introdução'), // título de seção
      p.paragrafo('Apresente o problema, a pergunta e o objetivo. O texto corre em duas colunas; tabela e figura ocupam a largura toda.'),
      p.secao('2 · Método'),
      p.paragrafo('Descreva o que foi feito, para que outra pessoa possa repetir.'),
      p.lista(['Primeiro passo do método.', 'Segundo passo do método.']),
      p.secao('3 · Resultados'),
      p.paragrafo('Apresente os resultados na ordem das perguntas da introdução. Tabela e figura numeram sozinhas.'),
      p.tabela({
        titulo: 'Título da tabela, acima dela', // numerada sozinha
        cab: ['Recorte', 'Elementos', 'Relações'],
        linhas: [['Centro', '120', '340'], ['Benfica', '95', '280'], ['Aldeota', '110', '310']],
        fonte: 'dados fictícios',
      }),
      p.figura(IMAGEM, 'Legenda da figura, em uma frase.', { fonte: 'LInA, 2026' }), // numerada sozinha
      p.nota('Nota: observação curta, em corpo menor.'),
      p.secao('4 · Conclusão'),
      p.paragrafo('Responda ao objetivo com os resultados e indique os limites do trabalho.'),
      p.referencias([
        'SOBRENOME, Nome. Título do livro. Cidade: Editora, 2020.',
        'SOBRENOME, Nome; SOBRENOME, Nome. Título do artigo. Periódico, v. 1, n. 2, p. 3–4, 2021.',
      ]),
    ];
  },
};
