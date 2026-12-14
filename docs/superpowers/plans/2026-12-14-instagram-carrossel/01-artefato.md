# 01 — Artefato de validação do carrossel

> **Para agentes:** sub-skill obrigatória: superpowers:subagent-driven-development (recomendada) ou superpowers:executing-plans, tarefa por tarefa. Passos em caixas (`- [ ]`).

**Objetivo:** página HTML, publicada como artefato privado, que mostra as seis categorias de carrossel no sistema LInA, com variantes lado a lado, para o dono escolher antes de qualquer gerador.

**Arquitetura:** página estática em `prototipo/instagram/`, cada lâmina é um `<section class="lamina">` de 1080×1350 px em escala CSS, montado por um script a partir de um objeto de dados por categoria. Reusa os motores do site (`lina-palette.js`, `lina-geometry.js`, `lina-texture.js`, `lina-image.js`) e os tokens. Uma função de autochecagem na própria página reprova margem, corpo e par de cores. Throwaway no sentido de código: o que fica é a escolha do dono, gravada na spec.

**Tecnologia:** HTML, CSS, JS sem build; fontes de `assets/fonts/` via `tokens/fonts.css`.

**Spec:** [`../../specs/2026-12-14-instagram-carrossel-design.md`](../../specs/2026-12-14-instagram-carrossel-design.md)

## Restrições globais

- Lâmina 1080×1350 px (4:5). Nunca outra proporção.
- Margem lateral mínima 80 px; título e assinatura da capa dentro de x 34–1046 (corte 3:4 da grade).
- Escala de corpos, em px a 1080 de largura, numa constante `TIPO` única: título 70, número em destaque 68, subtítulo 63, chamada 50, texto curto 40, nomes 35, corpo longo 30 (até 33), rótulo 30, nota 23. Nada abaixo de 23.
- Só Outfit (e JetBrains Mono se algum dado técnico pedir). Sem itálico como corpo.
- Só cores de `LinaPalette.COLORS`; todo par texto/fundo passa em `LinaPalette.check([fundo, texto]).ok`.
- Ícones só Phosphor (`assets/icons/phosphor/`). Nenhum ícone de interface do Instagram. Nenhum emoji.
- Formas: só via `LinaGeometry`; logo e assinatura só dos SVG de `assets/logos/sand/`.
- Textos em português do Brasil; conteúdo de exemplo verossímil, nomes fictícios.
- Não editar nada no drive.

## Foco de revisão

1. Título de capa longo (80+ caracteres): a página deve mostrar o estouro, não esconder (autochecagem acusa). Teste na Tarefa 1.
2. Capa vista na grade do perfil 3:4: título e assinatura não podem ser cortados. Teste na Tarefa 4.
3. Variante de cor que gere par inválido em alguma categoria: autochecagem acusa. Teste na Tarefa 3.
4. Foto retrato em lâmina de palestrante e foto paisagem em notícia: sem distorção (`object-fit`, nunca esticar). Teste na Tarefa 2.
5. Fonte não carregada (Outfit ausente) faria a medição mentir: a página espera `document.fonts.ready` antes de checar. Teste na Tarefa 1.

---

### Tarefa 1: esqueleto, escala, autochecagem e sequência de Eventos

**Arquivos:**
- Criar: `prototipo/instagram/index.html`, `prototipo/instagram/carrossel.js`, `prototipo/instagram/carrossel.css`

**Interfaces:**
- Produz: `const TIPO` (mapa papel → px), `const MARGEM = 80`, `const CORTE_GRADE = { x0: 34, x1: 1046 }`;
  `montarLamina(categoria, lamina, opcoes) -> HTMLElement`;
  `CATEGORIAS` (objeto: id → `{ nome, tag, laminas: [{ tipo, campos }] }`);
  `window.conferirLaminas() -> Promise<Array<{ lamina, regra, detalhe }>>` (lista vazia = tudo certo).

- [ ] **Passo 1:** `carrossel.js` com `TIPO`, `MARGEM`, `CORTE_GRADE` e `CATEGORIAS.eventos`: capa (nome, data, hora, local), programação, palestrante (foto + bio, duas instâncias), fechamento (chamada de inscrição e link). Foto de exemplo: gerar placeholder pontilhado com `LinaImage` a partir de imagem neutra do repositório, ou retângulo de cor quando não houver.
- [ ] **Passo 2:** `montarLamina` monta tag no topo (rótulo 30), assinatura LInA no rodapé (`lina-assinatura-pt-lateral-*.svg` na cor do par), conteúdo entre margens. Renderiza a 1080×1350 real e reduz por `transform: scale(.3)`.
- [ ] **Passo 3:** `conferirLaminas` espera `document.fonts.ready` e checa, para cada elemento de texto: caixa dentro de `MARGEM`; na capa, título e assinatura dentro de `CORTE_GRADE`; `font-size` computado ≥ 23 e pertencente a `TIPO`; par fundo/texto aprovado por `LinaPalette.check`; nenhum texto com `scrollHeight > clientHeight` (estouro).
- [ ] **Passo 4:** verificar no navegador. Abrir `prototipo/instagram/index.html` via servidor local (`python3 -m http.server` na raiz, em background) no painel do navegador; `javascript_tool`: `await conferirLaminas()`. Esperado: `[]`. Console sem erro.
- [ ] **Passo 5:** teste do foco 1 e 5: trocar temporariamente o título da capa por 90 caracteres; esperado: `conferirLaminas()` devolve item com `regra: 'estouro'`. Desfazer.
- [ ] **Passo 6:** captura de tela das quatro lâminas; olhar. Commit `feat(instagram): protótipo do carrossel com Eventos e autochecagem`.

### Tarefa 2: as outras cinco categorias

**Arquivos:**
- Modificar: `prototipo/instagram/carrossel.js` (só `CATEGORIAS` e tipos de lâmina novos)

**Interfaces:**
- Consome: `montarLamina`, `TIPO`, `conferirLaminas` da Tarefa 1.
- Produz: `CATEGORIAS.bolsas | noticias | producao | projetos | defesas`, com as lâminas da tabela "Estrutura do carrossel" da spec.

- [ ] **Passo 1:** acrescentar as cinco categorias, sequência exata da spec. Notícias: um texto que exige duas lâminas de texto. Projetos: lâmina de parceiros com dois logos de `assets/logos-institutions/` em placa clara. Defesas: banca com quatro nomes.
- [ ] **Passo 2:** foco 4: palestrante com foto retrato e notícia com foto paisagem; ambas com `object-fit: cover` e recorte centrado.
- [ ] **Passo 3:** `await conferirLaminas()` → `[]`. Rodar `node ferramentas/_aspecto.mjs prototipo/instagram` se aceitar pasta; esperado `distorcidas: 0` (se não aceitar, checar `naturalWidth/naturalHeight` contra a caixa no `javascript_tool`).
- [ ] **Passo 4:** captura de cada categoria; olhar. Commit `feat(instagram): seis categorias no protótipo`.

### Tarefa 3: variantes de cor, foto e capa

**Arquivos:**
- Modificar: `prototipo/instagram/carrossel.js`, `prototipo/instagram/index.html`, `prototipo/instagram/carrossel.css`

**Interfaces:**
- Consome: Tarefas 1–2.
- Produz: `opcoes = { cor: 'por-categoria' | 'ritmo', foto: 'pontilhada' | 'original', capa: 'a' | 'b' }`, lido de controles no topo da página e da URL (`?cor=ritmo&foto=original&capa=b`).

- [ ] **Passo 1:** `cor: 'por-categoria'`: um par fixo por categoria (seis pares válidos, família pode repetir). `cor: 'ritmo'`: categoria marcada por tag e por uma forma `LinaGeometry` própria; fundo alterna entre pares em sequência para ritmo na grade.
- [ ] **Passo 2:** `foto: 'pontilhada'` passa a foto por `LinaImage.render` com tons do par; `'original'` põe a foto em placa, textura `LinaTexture` só no fundo.
- [ ] **Passo 3:** duas composições de capa por categoria (`a`: título no terço inferior, foto ou textura acima; `b`: título no alto, bloco de dados embaixo).
- [ ] **Passo 4:** foco 3: rodar `conferirLaminas()` nas 2×2×2 = 8 combinações (loop no `javascript_tool` trocando `opcoes`). Esperado: `[]` em todas. Par inválido: trocar o par, não relaxar a checagem.
- [ ] **Passo 5:** commit `feat(instagram): variantes de cor, foto e capa`.

### Tarefa 4: sobreposições e simulação da grade do perfil

**Arquivos:**
- Modificar: `prototipo/instagram/carrossel.js`, `prototipo/instagram/carrossel.css`, `prototipo/instagram/index.html`

**Interfaces:**
- Consome: Tarefas 1–3.
- Produz: controle "Mostrar margens" (desenha `MARGEM` e `CORTE_GRADE` sobre cada lâmina); seção "Perfil": grade de 3 colunas, largura total 390 px (celular), capas das seis categorias recortadas em 3:4 centrado, 1 px entre células.

- [ ] **Passo 1:** sobreposição em camada própria, `pointer-events: none`, desligada por padrão.
- [ ] **Passo 2:** simulação do perfil com as capas na variante ativa, duas linhas (seis capas, ordem de publicação plausível).
- [ ] **Passo 3:** foco 2: no `javascript_tool`, para cada capa na grade, conferir que título e assinatura cabem na janela 3:4 (caixa do elemento dentro do recorte). Esperado: nenhum cortado.
- [ ] **Passo 4:** captura do perfil a 390 px de largura (`resize_window` preset mobile); olhar se o título lê. Voltar `resize_window` para desktop. Commit `feat(instagram): margens e simulação do perfil`.

### Tarefa 5: revisão, publicação e parada

**Arquivos:**
- Modificar: o que a revisão pedir, só em `prototipo/instagram/`
- Modificar: `docs/superpowers/plans/2026-12-14-instagram-carrossel/progress.md`

- [ ] **Passo 1:** rodar `design:design-critique` e `design:accessibility-review` sobre as capturas; corrigir só o que fere a spec ou o CLAUDE.md (regras LInA vencem a skill).
- [ ] **Passo 2:** `await conferirLaminas()` → `[]` nas 8 combinações de novo.
- [ ] **Passo 3:** `guide` (topic pages) e publicar com `publish_files` (`index.html`, `carrossel.js`, `carrossel.css`, e os assets que a página carrega, nos mesmos caminhos relativos). Abrir a URL e conferir que carrega fontes e motores.
- [ ] **Passo 4:** commit `feat(instagram): artefato de validação publicado`; progress atualizado.
- [ ] **Passo 5:** parada. Mostrar ao dono o link e três perguntas: cor (`por-categoria` ou `ritmo`), foto (`pontilhada` ou `original`), capa (`a` ou `b`, por categoria se quiser). Gravar a resposta na spec, seção "Decisões visuais abertas", com data. Só então escrever o 02.
