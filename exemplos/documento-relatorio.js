// Relatório do LInA. Crie sua cópia com: lina-design-system iniciar documento --modelo relatorio
// O arquivo exporta três coisas: modelo, meta e conteudo.
module.exports = {
  // Modelo: 'relatorio', 'artigo' ou 'pop'.
  modelo: 'relatorio',

  // Capa. Só `titulo` é obrigatório; campo ausente: a linha some da capa.
  meta: {
    titulo: 'Relatório anual 2026',
    subtitulo: 'Pesquisa, ensino e extensão do laboratório',
    rotulo: 'Relatório institucional',
    instituicao: 'LInA · UFC',
    local: 'Fortaleza',
    data: '2026',
    laboratorio: 'Laboratório de Modelagem da Informação',
    lema: 'Arte · Arquitetura · Ambiente',
    departamento: 'Departamento de Arquitetura, Urbanismo e Design',
    universidade: 'Universidade Federal do Ceará',
    codigo: 'REL-2026-01',
    versao: '1.0',
  },

  // conteudo(p): devolve a lista de peças, na ordem em que aparecem. `p` tem as peças.
  conteudo: (p) => {
    // Troque pelo caminho da sua imagem, relativo a este arquivo (ex.: 'figuras/mapa.png').
    const IMAGEM = '__PLUGIN__/templates/apresentacao/potx/trama-capa.png';
    return [
      p.secao('1 · Apresentação'), // título de seção
      p.paragrafo('Este relatório resume as atividades do ano. O texto é fictício e serve só de modelo: apague e escreva o seu. O texto corre em duas colunas; tabela e figura ocupam a largura da página, como neste modelo.'),
      p.subsecao('1.1 · Linhas de pesquisa'), // título de subseção
      p.lista(['Primeira linha, em uma frase curta.', 'Segunda linha, em uma frase curta.', 'Terceira linha, em uma frase curta.']),
      p.secao('2 · Resultados'),
      p.paragrafo('A tabela e a figura recebem número sozinhas. O título da tabela vai acima; a fonte, abaixo.'),
      p.tabela({
        titulo: 'Produção por tipo, 2025 e 2026', // opcional: sem título a tabela não é numerada
        cab: ['Tipo', '2025', '2026'],
        linhas: [['Artigos', '8', '11'], ['Capítulos', '3', '4'], ['Orientações', '12', '14']],
        fonte: 'dados fictícios',
      }),
      p.figura(IMAGEM, 'Legenda da figura, em uma frase.', { fonte: 'LInA, 2026', largura: 440 }), // { fonte, largura } são opcionais; largura em px
      p.nota('Nota: texto de apoio, em corpo menor, para observações que não cabem no parágrafo.'),
      p.referencias([
        'SOBRENOME, Nome. Título do livro. Cidade: Editora, 2020.',
        'SOBRENOME, Nome. Título do artigo. Periódico, v. 1, n. 2, p. 3–4, 2021.',
      ]),
    ];
  },
};
