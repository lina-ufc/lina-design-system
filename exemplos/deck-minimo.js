// Deck mínimo do LInA: seis slides. Gere com: lina-design-system deck <este-arquivo>
// Para ver os layouts e os espaços de cada um: lina-design-system layouts
module.exports = ({ s, comp, opcoes, A }) => {
  // Texto do rodapé de todos os slides.
  opcoes.rodape = 'Seminário de pesquisa · LInA';

  // s('<layout>', preenchimento): um slide. As chaves do preenchimento são os espaços do layout.
  // `itens` é a lista de itens do layout; `notas` são as notas do apresentador (\n separa parágrafos).
  s('1.2 Capa', {
    'Evento': 'Seminário de pesquisa · 2026',
    'Título': 'Título do trabalho: subtítulo em uma linha',
    'Apresentador': 'Nome do Apresentador',
    'Coautores': 'Coautora Sobrenome · Coautor Sobrenome',
    notas: 'Bom dia. Hoje vou mostrar o trabalho em três partes.',
  });

  s('1.4 Sumário', {
    'Rótulo': 'Sumário',
    'Título': 'O que vamos ver',
    itens: [
      { Item: 'Contexto', Descrição: 'Por que o tema importa' },
      { Item: 'Método', Descrição: 'Como foi feito' },
      { Item: 'Resultados', Descrição: 'O que apareceu' },
      { Item: 'Conclusões', Descrição: 'O que fica' },
    ],
  });

  s('1.5 Seção', { 'Número': '01', 'Título': 'Contexto', 'Descrição': 'Uma frase sobre o que esta seção mostra.' });

  s('4.1 Imagem lateral', {
    'Rótulo': '01 · Contexto',
    'Título': 'Uma afirmação por slide, escrita como frase',
    'Texto': 'Duas ou três frases que sustentam a afirmação do título.',
    // Troque pelo caminho da imagem, relativo a este arquivo: require('path').join(__dirname, 'foto.png')
    'Imagem': { img: A('gen/provisoria.png'), alt: 'Descreva a imagem para quem não a vê' },
  });

  // O terceiro argumento de s() recebe o slide e desenha componentes (tabela, declaração, cartão...).
  s('5.5 Tabela', { 'Rótulo': '03 · Resultados', 'Título': 'Dois métodos, três amostras', 'Fonte': 'Fonte: dados fictícios.' }, (sl) =>
    comp.tabela(sl, { cab: ['Amostra', 'Método A', 'Método B'], destaque: 2,
      linhas: [['A1', '0,8%', '1,2%'], ['A2', '0,6%', '1,9%'], ['A3', '0,7%', '1,1%']] }));

  s('6.1 Encerramento', { 'Título': 'Obrigado', 'Apresentador': 'Nome do Apresentador', 'Contato': 'nome@exemplo.org' });
};
