---
name: instagram-post-formulario
description: Post do Instagram nasce de um formulário por categoria; cada dado aparece numa só lâmina; campos opcionais decidem quais lâminas existem; vagas empilhadas
type: regra
---

Decisão do dono (2026-12-14), ao achar redundância no post de bolsa (descrição repetia nível, valor e prazo):

- O agente recebe o conteúdo como um formulário. Com o formulário preenchido, monta qualquer variação do post.
- Cada dado aparece numa só lâmina. Lâmina sem dado próprio não existe (a antiga "descrição em perguntas" saiu).
- Bolsa, campos: `chamada` (antetítulo: programa, edital), `projeto`, `orientacao` (0 a 4), `foto`,
  `sobre`, `requisitos[]`, `carga`, `duracao` (opcionais; algum preenchido cria a lâmina Sobre),
  `niveis[]` ({nivel, vagas, valor, areas}; `areas` = cursos aceitos, obrigatório, sai na faixa do nível), `datas[]` (a 1ª é a inscrição; 1 ou mais),
  `inscricao` ({como, url}), `edital`, `contato`; `instituicoes: true` (opcional) liga as logos IAUD, UFC e PPGAU+D
  no rodapé e no Fim; sem ele, só a logo LInA (ver `instagram-so-logo-lina.md`).
- Padrão de anúncio (decisão de 2026-12-14): toda bolsa sai com o conjunto do Distrito de Inovação em Saúde.
  Obrigatórios: chamada, projeto, foto, orientacao, sobre, carga, duracao, niveis (com areas), datas, documentos,
  inscricao.url, edital. Falta vira aviso no rascunho e erro no gerador. Opcionais: requisitos, contato.
  Caso real de referência: editais 01 e 02/2026 (Drive, pasta EDITAIS do link tinyurl.com/m4mvpf3s).
- Ordem: capa, sobre?, vagas, cronograma, inscrição, fim. Cronograma sempre, mesmo com 1 data (linha de até 6 células,
  trilho só até a última, no alto da lâmina; não centralizar). Sempre 6 lâminas. Decisão de 2026-12-14.
- Vagas: 1 a 4 níveis; 1 e 2 em faixas empilhadas, grade 2×2 a partir de 3 (o 3º ocupa a linha de baixo). Nenhum bloco com
  destaque de cor (ver `vagas-sem-destaque.md`). "por mês" só quando o valor é em R$.
- Rótulos internos: opção D (2026-12-14): frase, peso 300, 35 px, com ícone Phosphor antes; nunca no formato da tag #BOLSAS
  (caixa alta, 800, espaçado). No cronograma, sem ícone por linha.
- Datas entram em ISO (AAAA-MM-DD, início e fim opcional, hora opcional); o formato sai de uma função só, igual em todo o post.
  Cronograma com um corpo único para todas as datas (64 px; 56 com 7 ou mais). Nenhuma data em destaque (sem bloco damasco).
  A lista de datas é a que o edital decide: pode ter menos ou mais itens.
- Formato de data: "11 dez", "11 a 17 dez", "01 jan 2027" (rejeitado: "11/12").
- Inscrição: passos numerados (01 como se inscrever, 02 documentos, 03 edital, 04 contato) sob "Como se inscrever";
  o prazo nunca aparece na inscrição, só no cronograma. Rejeitados: blocos que enchem, chamada grande com colunas.
- A lâmina Inscrição leva uma única etiqueta "links na bio" (link no Instagram não é clicável), à direita do título, não uma por endereço. Campo `documentos[]` = o que anexar.
- Especificação: seção "Categoria Bolsas: formulário e lâminas" em `docs/superpowers/specs/2026-12-14-instagram-carrossel-design.md`.
- Rascunho: `.superpowers/sdd/01-artefato/spike/variacoes-bolsa.html?so=mDpost,mDmin` (`FORM`, `montar`).
