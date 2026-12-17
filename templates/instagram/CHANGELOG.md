# Template de Instagram LINA — histórico de versões

A primeira linha `## x.y.z` é a versão atual. Release: tag `instagram-vX.Y.Z`, gerada por `sh downloads/instagram.sh --publicar`.

## 0.1.0 — 2026-12-17

Primeira versão: lâminas de Bolsas.

- `Instagram-Bolsas.vectorcraft`: 18 pranchetas 1080 × 1350 com todas as variantes das lâminas de Bolsas e sete amostras globais. Requer a fonte Outfit instalada no sistema.

## Como gerar

1. `node downloads/instagram-variantes.mjs <pasta>`: um SVG por variante e o `variantes.json` com a posição de cada uma.
2. VectorCraft: documento em Pixels com 18 pranchetas 1080 × 1350 nas posições do `variantes.json` (x = coluna × 1180, y = linha × 1450). Em cada prancheta, `file.place` do SVG com `link: false`, `crop: "crop"` (sem isso o padrão de linhas vaza e a lâmina encolhe) e o `rect` da prancheta.
3. Amostras globais: `turquesa-fundo`, `creme`, `damasco`, `turquesa-tinta`, `turquesa-fundo-escuro-22`, `-44` e `-66` (`turquesa-fundo` misturado com 22, 44 e 66% de preto). Salvar compactado como `downloads/Instagram-Bolsas.vectorcraft`.
4. `sh downloads/instagram.sh` e conferir; `--publicar` cria a tag e a release.
