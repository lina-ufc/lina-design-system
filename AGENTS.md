# LInA Design System

Este arquivo é para agentes sem o plugin instalado; com o plugin, a skill `skills/lina-design-system/SKILL.md` é a porta de entrada.

Sistema de design do LInA (Laboratório de Modelagem da Informação: Arte · Arquitetura · Ambiente, IAUD/UFC): marca, cores, padrões, tipografia, ícones, componentes e templates de apresentação e documento.

## Regras que mais quebram

- Cores só de `assets/lina-palette.js`. Nunca invente um valor.
- Imagem nunca é distorcida: mantenha a proporção.
- Ícones só Phosphor (`assets/icons/`).
- Grafia "LInA". Sem emoji.
- Textos públicos em português do Brasil.
- Formas do LInA saem de `assets/lina-geometry.js`; não desenhe à mão.

## Gerar peças

Rode a partir da raiz do repositório. Saídas ficam na pasta atual; não edite arquivos do sistema.

```sh
node ferramentas/lina-design-system.mjs ambiente            # confere os programas
node ferramentas/lina-design-system.mjs iniciar deck        # ou: iniciar documento
# edite o arquivo criado
node ferramentas/lina-design-system.mjs deck <arquivo>      # ou: documento <arquivo>
node ferramentas/lina-design-system.mjs conferir <arquivo>  # PNG das páginas; olhe antes de entregar
```

`--help` de cada subcomando é a referência. `layouts`, `componentes` e `cores` dão as listas. `textura` e `imagem` geram padrões e fotos pontilhadas.

## Ler mais

- `skills/lina-design-system/SKILL.md`: índice por assunto, onde está cada regra.
- `README.md`: visão geral e fluxo de trabalho.
- https://lina-ufc.github.io/lina-design-system/recursos.html#s-para-agentes: instalação e atualização do plugin, downloads e arquivos para agentes (página do site, fora do plugin).

`CLAUDE.md` é da equipe que mantém o sistema e não se aplica a quem só usa.
