# 03 — `.vectorcraft` de Bolsas

> **Para agentes:** sub-skill obrigatória: superpowers:subagent-driven-development (recomendada) ou superpowers:executing-plans, tarefa por tarefa. Passos em caixas (`- [ ]`). As tarefas 2 e 3 usam o MCP do VectorCraft: o controlador as faz, não um subagente.

**Objetivo:** `downloads/Instagram-Bolsas.vectorcraft`, uma prancheta 1080 × 1350 por variante de lâmina de Bolsas, com texto vivo, gerado a partir do gerador do 02 e distribuído em release própria (`instagram-vX.Y.Z`).

**Arquitetura:** um script Node gera o SVG de cada variante com as funções do 02 (`capa`, `sobre`, `vagas`, `cronograma`, `inscricao`, `fim`). O controlador abre um documento novo no VectorCraft pelo MCP, cria as pranchetas e põe cada SVG com `file.place` (`link: false`). `downloads/instagram.sh` confere o arquivo e publica a release, como `downloads/marca.sh`.

**Spec:** [`../../specs/2026-12-14-instagram-carrossel-design.md`](../../specs/2026-12-14-instagram-carrossel-design.md), "`.vectorcraft`" em "Decisões após revisão" e "Arquivos (proposta)".

**Decisões do dono (2026-12-14):** release própria; uma prancheta por variante (`memoria/instagram-variantes-vectorcraft.md`); o post do Distrito vale como teste com post real; texto vivo (`memoria/texto-vivo-vectorcraft.md`); só logo LInA por padrão (`memoria/instagram-so-logo-lina.md`).

## Restrições globais

- Prancheta 1080 × 1350 px, uma por variante, nome `NN-lamina-variante` (ex.: `03-vagas-4-niveis`).
- Texto vivo: Outfit 300 e 800, editável. Nada convertido em curvas.
- Fotos e padrão de linhas entram como estão no SVG do gerador (imagem e caminhos).
- O `.vectorcraft` fica fora do git (`downloads/*.vectorcraft` já está no `.gitignore`).
- Mensagens e textos em português. Nenhuma dependência nova.

## Variantes (pranchetas)

Dados de base: `exemplos/post-bolsas.js` (Distrito), foto `exemplos/img/bolsas-capa.jpg`.

| # | Lâmina | Variantes |
| --- | --- | --- |
| 01 | Capa | 1, 2, 3 e 4 orientadores; título com subtítulo (Fortaleza Eclética) |
| 02 | Sobre | sem requisitos; com requisitos |
| 03 | Vagas | 1, 2, 3 e 4 níveis |
| 04 | Cronograma | 6 datas (64 px); 7 datas (56 px) |
| 05 | Inscrição | 3 passos; 4 passos (com contato) |
| 06 | Fim | só LInA; com instituições |
| 07 | Lâmina comum | rodapé com instituições (Sobre do Distrito com `instituicoes: true`) |

Total: 18 pranchetas, em linhas por lâmina.

---

### Tarefa 1: SVG das variantes

**Arquivos:**
- Criar: `downloads/instagram-variantes.mjs`
- Testar: `ferramentas/test/post-variantes.test.mjs`

**Interfaces:**
- Consome: `capa`, `sobre`, `vagas`, `cronograma`, `inscricao` (`ferramentas/_post-bolsas.mjs`), `fim` (`ferramentas/_post-pecas.mjs`), `exemplos/post-bolsas.js`.
- Produz: `node downloads/instagram-variantes.mjs <pasta>` grava `NN-lamina-variante.svg` (18 arquivos) e `variantes.json` (`[{ nome, linha, coluna }]`, a posição de cada prancheta).

- [ ] **Passo 1: teste que falha.** Rodar o script num `mkdtemp`: 18 SVG com `viewBox="0 0 1080 1350"`, nomes únicos, `variantes.json` com 18 entradas e as 7 linhas da tabela; `03-vagas-4-niveis.svg` tem 4 rótulos de nível; `06-fim-instituicoes.svg` tem 4 `<image`, `06-fim-lina.svg` tem 1.
- [ ] **Passo 2:** falha (script inexistente).
- [ ] **Passo 3: implementar.** Dados das variantes no próprio script, partindo do Distrito; níveis extras: Doutorado (1 vaga, R$ 3.100, "Arquitetura, Urbanismo e Design") e Especialização (1 vaga, sem bolsa, "Design"); orientadores extras: Diego Ricca, Renan Leite; Eclética com `foco: 0.56, realce: 1` e a foto do Distrito (a do leão não está no git). Semente fixa (`1`) para o arquivo sair igual a cada geração.
- [ ] **Passo 4:** passa; suíte inteira `node --test 'ferramentas/test/*.test.mjs'`.
- [ ] **Passo 5:** commit `feat(instagram): SVG de todas as variantes de Bolsas`.

### Tarefa 2: Teste de importação no VectorCraft (controlador, parada se falhar)

- [ ] **Passo 1:** documento novo; `file.place` de `03-vagas-2-niveis.svg` e `01-capa-2-orientadores.svg` com `link: false` e `rect` de uma prancheta 1080 × 1350.
- [ ] **Passo 2:** `doc_inspect` e `render_preview`. Conferir: tamanho (px tratado como pt? se vier 810 × 1012,5, ajustar com `rect` ou escala); texto vivo na Outfit 300/800, editável; logos com a cor do texto (o filtro `feFlood` + `feComposite` pode não vir); foto e camadas pontilhadas da capa; padrão de linhas.
- [ ] **Passo 3:** o que não vier certo, corrigir na origem com o mínimo: ex. logo já recolorido no SVG de variante (opção `vetorcraft` no script da tarefa 1, sem mudar o gerador), ou texto com `xml:space`. Registrar em `records/03-importacao.md`. Se o texto não vier vivo de jeito nenhum: parar e perguntar ao dono.

### Tarefa 3: Montar `Instagram-Bolsas.vectorcraft` (controlador)

- [ ] **Passo 1:** documento novo; 18 pranchetas 1080 × 1350 com os nomes de `variantes.json`, em linhas por lâmina (`artboard.new`, intervalo 100).
- [ ] **Passo 2:** `file.place` de cada SVG na sua prancheta (`link: false`, `rect` da prancheta).
- [ ] **Passo 3:** amostras globais com as cores de Bolsas (`turquesa-fundo`, `creme`, `damasco`, `turquesa-tinta`, os três tons escurecidos da capa), nomes como em `LinaPalette.COLORS`.
- [ ] **Passo 4:** salvar em `downloads/Instagram-Bolsas.vectorcraft`; exportar as pranchetas em PNG para um temporário; montar lado a lado com as PNG do gerador (mesmas variantes) e comparar. Diferença visível: voltar à tarefa 2.

### Tarefa 4: Release

**Arquivos:**
- Criar: `templates/instagram/CHANGELOG.md` (versão 0.1.0, com "Como gerar" curto: comando da tarefa 1 e os passos no VectorCraft)
- Criar: `downloads/instagram.sh` (molde de `downloads/marca.sh`: versão do CHANGELOG, confere `downloads/Instagram-Bolsas.vectorcraft`, `--publicar` cria a tag `instagram-vX.Y.Z` e a release com as notas da versão)

- [ ] **Passo 1:** `sh downloads/instagram.sh` sem `--publicar` lista o arquivo e sai 0; sem o arquivo, sai 1 com "falta downloads/Instagram-Bolsas.vectorcraft (gerar no VectorCraft)".
- [ ] **Passo 2:** commit `feat(instagram): release do template de Bolsas`.

### Tarefa 5: Verificação e publicação

- [ ] **Passo 1:** mostrar ao dono a montagem das 18 pranchetas (PNG exportado do VectorCraft) e abrir o `.vectorcraft` no app para ele conferir texto vivo.
- [ ] **Passo 2:** com o OK do dono, `sh downloads/instagram.sh --publicar` (tag e release no GitHub: ação externa, só com o OK).
- [ ] **Passo 3:** atualizar `progress.md` e `README.md` do plano; commit `docs(instagram): subplano 03 verificado`.
