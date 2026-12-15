// Post de Instagram, categoria Bolsas: formulário real do Distrito de Inovação em Saúde.
module.exports = {
  // Categoria do post: define cores e lâminas.
  categoria: 'bolsas',
  // Texto da legenda do post no Instagram.
  legenda: 'Estão abertas as inscrições para bolsas de mestrado e graduação no Distrito de Inovação em Saúde da UFC. Inscrições de 11 a 17 de dezembro. Edital e formulário no link da bio.',
  // Foto da capa, relativa a este arquivo.
  foto: 'img/bolsas-capa.jpg',
  // Faixa acima do título: número do edital.
  chamada: 'Editais nº 01 e 02/2026',
  // Nome do projeto; "Título: subtítulo" vira título e subtítulo.
  projeto: 'Distrito de Inovação em Saúde da UFC',
  // Orientadores (1 a 4 nomes). Nomes de teste: o post real não traz nomes.
  orientacao: ['Lara Furtado', 'Daniel Cardoso'],
  // Resumo do trabalho do bolsista.
  sobre: 'Análise urbana e territorial: indicadores, parâmetros urbanísticos, geoprocessamento, diagnósticos e relatórios da pesquisa.',
  // Carga horária semanal.
  carga: '12h semanais',
  // Duração da bolsa.
  duracao: '12 meses',
  // Níveis de bolsa (1 a 4): nível, vagas, valor e áreas aceitas.
  niveis: [
    { nivel: 'Mestrado', vagas: '1 vaga', valor: 'R$ 2.100', areas: 'Arquitetura, Urbanismo e Design' },
    { nivel: 'Graduação', vagas: '2 vagas', valor: 'R$ 1.000', areas: 'Arquitetura, Urbanismo e Design, Economia, Computação ou Geografia' },
  ],
  // Cronograma (1 a 8 linhas): [rótulo, início AAAA-MM-DD, fim opcional].
  datas: [
    ['Inscrições', '2026-12-11', '2026-12-17'],
    ['Homologação', '2026-12-17'],
    ['Resultado curricular', '2026-12-18'],
    ['Entrevistas remotas', '2026-12-21', '2026-12-22'],
    ['Resultado final', '2026-12-26'],
    ['Início das atividades', '2027-01-01'],
  ],
  // Documentos exigidos na inscrição.
  documentos: ['Currículo Lattes ou equivalente', 'Histórico acadêmico', 'Portfólio (opcional)'],
  // Como e onde se inscrever.
  inscricao: { como: 'Inscreva-se pelo formulário', url: 'forms.gle/dBJDcNSVbR55z5GYA' },
  // Endereço do edital completo.
  edital: 'tinyurl.com/m4mvpf3s',
  // Campo opcional, ausente aqui: `instituicoes: true` põe as logos IAUD, UFC e PPGAU+D junto da LInA (padrão: só a LInA).
};
