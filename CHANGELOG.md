# Plugin lina-design-system · histórico de versões

A versão mais recente é o primeiro título `## x.y.z`. Para publicar uma versão nova: escreva a entrada aqui,
atualize `version` em `plugin.json` e `.claude-plugin/plugin.json`, faça o commit e crie a tag `plugin-vx.y.z`
(o GitHub Actions confere as versões e cria a release).

- **Maior** (1.0.0): subcomando removido ou renomeado, opção que muda de significado. Quem automatiza precisa ajustar.
- **Menor** (0.2.0): subcomando ou opção nova, mudança de comportamento que não quebra o uso existente.
- **Correção** (0.1.1): erro em subcomando, mensagem ou texto de ajuda.

## 0.2.0 · 2026-12-17

- `iniciar post`, `post` e `conferir` para posts de Instagram (carrossel por categoria).
- `documento`: peças novas no modelo POP — faixa pontilhada, `meta.subtitulo`, `p.cartao`, figura dentro do passo, seção numerada e texto entre crases em mono. Detalhes em `templates/documento-a4/CHANGELOG.md` (1.1.0).

## 0.1.0 · 2026-11-29

Primeira versão do plugin, para Claude Code, Codex e Antigravity CLI. O comando `lina-design-system` reúne:
- `ambiente`: confere o que a máquina tem para gerar as peças e diz o que instalar.
- `layouts` e `componentes`: listam os layouts de slide e os componentes do sistema.
- `iniciar`: cria um deck ou documento a partir de um modelo.
- `deck` e `documento`: geram a apresentação e o documento (.docx e .pdf).
- `conferir`: gera PNG das páginas para olhar.
- `cores`, `textura` e `imagem`: paleta, texturas e imagens com tratamento LInA.
- `versao`: mostra a versão instalada e avisa quando há uma nova.
