# Carrossel de Instagram LInA: design

Data: 2026-12-14. Estado: rascunho para aprovação.

## Intenção

Bolsistas e alunos publicam no Instagram do laboratório usando templates do Illustrator
feitos para a marca antiga (LED): outra fonte, cores fora da paleta LInA, ícones do
próprio Instagram na última lâmina. O objetivo é substituir esses templates por um
template LInA de carrossel e por um fluxo guiado pela skill `lina-design-system`, que
leva quem não é designer do conteúdo ao post pronto sem abrir o Illustrator.

Fonte analisada: `Shared drives/LInA_GESTAO/[led]TEMPLATES/INSTAGRAM/` (5 arquivos `.ai`,
17 lâminas, 1080×1350). Não editar lá.

## Metas

- Seis categorias de carrossel no feed: Bolsas, Eventos, Notícias (inclui prêmios),
  Produção acadêmica, Projetos, Defesas (TCC, mestrado, doutorado).
- Gerador por código no molde do deck: `iniciar post`, `post`, `conferir`.
- Arquivo `.vectorcraft` com as pranchetas de cada layout, derivado do gerador, para
  quem quiser ajustar à mão.
- Instruções na skill: brainstorm do conteúdo, proposta de layouts para aprovar,
  geração e conferência.
- Página "Redes sociais" no site (`capitulos/templates/4-redes-sociais.html`, hoje
  vazia) com formato, zonas seguras, categorias e como gerar.

## Fora do escopo

- Stories, Reels, capas de destaque (fase seguinte: Reels).
- Agendar ou publicar no Instagram.
- Converter posts antigos.

## Anti-metas

- Parecer template genérico de Canva ou repetir a linguagem LED com cores novas.
- Título ilegível na grade do perfil.
- Aluno "melhorando" o layout: o gerador só aceita campos, não posições.
- Ícones de interface do Instagram dentro da arte.

## Restrições técnicas (pesquisa, 2026-12)

- Formato: 1080×1350 (4:5). É o máximo aceito em carrossel e pela API de agendamento;
  3:4 (1080×1440) só vale em foto única.
- Grade do perfil mostra miniatura 3:4: a capa perde cerca de 34 px de cada lado.
  Margem lateral mínima de 80 px em toda lâmina; título e selo da capa dentro de
  1012×1350 central.
- Miniatura na grade tem cerca de ⅓ da largura do celular: título da capa com corpo
  grande, poucas palavras, contraste alto.
- Escala de corpos herdada dos templates antigos (decisão do usuário: "funcionavam bem";
  medidos nos `.ai`, px a 1080 de largura). Troca só a família (Lato e Exo viram Outfit):

  | Papel | px | Origem |
  |---|---|---|
  | título | 70 | títulos de capa (Exo SemiBold) |
  | número em destaque | 68 | datas da bolsa (Exo Bold) |
  | subtítulo | 63 | subtítulos de capa (Lato Light) |
  | chamada / link | 50 | link na bio, URL, nome na citação |
  | texto curto, citação | 40 | texto da notícia |
  | nomes | 35 | orientadores, autores |
  | corpo longo | 30 a 33 | descrição, resumo, abstract |
  | rótulo, tag | 30 | `#CATEGORIA`, rótulos |
  | nota | 23 | @ de contas, palavras-chave (antes 20) |
- Sem zonas de interface por cima da arte no feed (ao contrário de Stories e Reels),
  exceto os pontos de paginação abaixo da imagem.
- Fontes: Cropix, Postfolio, CampaignSwift, Buffer, Central de Ajuda do Instagram
  (página 1631821640426723). Números divergem entre fontes; adotados os conservadores.

## Abordagens consideradas

- **A. VectorCraft como mestre, preenchido por agente via MCP.** Um arquivo só, mas exige
  VectorCraft e MCP em cada aluno, troca de texto frágil, nenhum outro agente gera.
- **B. Gerador por código (escolhida pelo usuário).** Mesmo padrão do deck; determinístico;
  qualquer agente roda; reusa paleta, textura e imagem pontilhada; zona segura, contraste
  e estouro de texto viram checagem automática. Custo: mudar layout é mexer no gerador.
- **C. Só VectorCraft, edição manual.** Mais simples, mas o agente não cria o post.

## Estrutura do carrossel (proposta, a validar no artefato)

Toda lâmina: tag da categoria no topo, assinatura LInA no rodapé, margens de meia
célula ou mais e as laterais acima. Toda sequência: capa, miolo, fechamento.

| Categoria | Capa | Miolo (repetível onde indicado) | Fechamento |
|---|---|---|---|
| Bolsas | sigla, título, datas-chave | vagas e requisitos; cronograma | link do edital |
| Eventos | nome, data, hora, local | programação; palestrante (foto + bio, repetível) | inscrição |
| Notícias | título, foto | texto (repetível); imagem com legenda; citação | fonte |
| Produção acadêmica | tipo, veículo, ano, título, autores | resumo; figura | DOI ou link |
| Projetos | título, tipo, coordenação | resumo; imagem; equipe e parceiros (logos) | link |
| Defesas | nível, título, candidato, data, hora, local | banca; resumo | link da transmissão |

Fechamento substitui os ícones do Instagram por uma chamada específica (o que fazer e
onde) e a assinatura.

## Decisões visuais abertas (o artefato mostra as variantes, o usuário escolhe)

1. **Cor e categoria.** A paleta tem 12 cores em 5 famílias; não há seis matizes
   distintos. Variante 1: par de cores fixo por categoria (repete família). Variante 2:
   categoria marcada por tag e forma geométrica; cor alterna para dar ritmo à grade.
2. **Foto.** Variante 1: foto pontilhada (`lina-image`). Variante 2: foto original em
   placa, pontilhado só em textura de fundo.
3. **Capa.** Duas composições por categoria, vistas também na simulação da grade 3:4.

**Escolhas do dono (2026-12-14, no artefato):**
- Cor: por categoria (par fixo por categoria).
- Capa: B, título no alto, dados embaixo.
- Foto: nenhuma das duas. O dono achou o visual pobre perto dos templates antigos, que
  tinham mais nuance: fios de separação, imagem de fundo com tratamento de cor, texturas.
  Segunda rodada do artefato antes do gerador.

## Artefato de validação (primeiro entregável)

Página HTML publicada como artefato privado, feita com `tokens/`, `lina-geometry.js`,
`lina-palette.js`, `lina-texture.js` e `lina-image.js`:

- as seis sequências com conteúdo de exemplo realista;
- variantes das decisões abertas lado a lado;
- sobreposição ligável de margens e zona segura 3:4;
- simulação do perfil: grade 3×N com as capas cortadas em 3:4 no tamanho de celular.

Os layouts aprovados aqui viram a especificação do gerador.

## Gerador

- Subcomandos: `iniciar post --categoria <id> [nome]` cria `<nome>.post.js` com os
  campos da categoria; `post <arquivo>` gera `<nome>-post/01.png … NN.png`; `conferir`
  passa a cobrir post (proporção, zona segura, par de cores válido, texto que não cabe).
- Texto que não cabe na caixa é erro com mensagem em português, não redução automática
  de corpo.
- Saída também em SVG (base do `.vectorcraft`).
- Legenda do post e texto alternativo por lâmina como campos do arquivo; o comando grava
  `legenda.txt` ao lado das PNG. (Proposta do Claude: o Instagram tem campo de texto
  alternativo e a legenda era um `.gdoc` solto na pasta antiga.)

## Skill

Nova seção em `skills/lina-design-system/SKILL.md` (índice; regras em
`templates/instagram/README.md`):

1. Entender o conteúdo: categoria, o que comunicar, para quem, ação esperada, prazo,
   materiais disponíveis (fotos, logos, textos). Perguntas por categoria.
2. Propor duas ou três sequências de lâminas, renderizadas em PNG pequeno, e esperar
   aprovação.
3. Gerar, rodar `conferir`, olhar as PNG, entregar PNG, legenda e texto alternativo.

## Site

`capitulos/templates/4-redes-sociais.html`: formato e zonas seguras (diagrama), seis
categorias com sequências, regras de texto e imagem, como gerar. Atualizar a entrada em
`sistema.json` e regerar com `python3 sistema.py`.

## Arquivos (proposta)

`templates/instagram/` com `README.md` e `CHANGELOG.md`; gerador em
`ferramentas/_post.mjs`; exemplo em `exemplos/` ao lado do deck mínimo.
`.vectorcraft` fora do git, na release, como a marca.

## Decisões após revisão (chamadas do Claude, salvo indicação)

- **Entrega em etapas (decisão do usuário):** o artefato valida o sistema visual das seis
  categorias; o gerador sai primeiro com o motor e uma categoria completa, validada em
  post real; as outras cinco entram depois, uma por subplano. Primeira categoria:
  Eventos (chamada do Claude: exercita foto, lâmina repetível, data e hora, chamada
  final).

- **Ordem:** o artefato é a tarefa 1, com parada obrigatória até o usuário escolher as
  variantes. O gerador implementa só a variante escolhida, sem opções paralelas.
- **Arquivo do post:** mesmo padrão do `.deck.js`: módulo que exporta um objeto de dados
  (categoria, lista explícita de lâminas com `tipo` e campos, legenda, texto alternativo).
  Repetição = repetir a lâmina na lista. Exemplo em `exemplos/` na raiz, como o deck.
- **Renderização:** layout calculado em Node a partir das métricas da Outfit
  (`assets/fonts/`), saída SVG com texto vivo (`<text>`), PNG pelo `sharp` já instalado
  com a fonte do repositório. Sem navegador headless no aluno. Estouro de caixa medido
  pelas métricas reais.
- **`.vectorcraft`:** entregável desta fase (pedido do usuário). Gerado localmente
  importando os SVG pelo MCP do VectorCraft, uma prancheta por tipo de lâmina, texto vivo
  (regra `memoria/texto-vivo-vectorcraft.md`). Fora do git, na release.
- **Imagens:** o aluno informa caminhos no arquivo do post; o gerador aplica o tratamento
  da variante aprovada (`lina-image` se pontilhada). Logos de parceiros vêm de
  `assets/logos-institutions/`, sempre em placa clara, como no deck.
- **Cores no `conferir`:** reusa `pair()` de `assets/lina-palette.js` (contraste mínimo 3 e
  pares a evitar). Sem limite próprio.
- **Corpos:** a escala acima, numa constante única. Abaixo de 23 px é erro no `conferir`.
  Itálico como corpo de texto sai (Outfit não tem itálico); o resto da escala fica.

## Fica com quem constrói

Tecnologia de rasterização (o pacote já tem `sharp`), organização interna do gerador,
limites de caracteres por caixa (derivados dos layouts aprovados), conteúdo de exemplo.
