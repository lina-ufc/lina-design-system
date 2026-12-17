# 03 — Teste de importação no VectorCraft

Sonda com `capa`, `vagas` e `fim` (com instituições), antes do script de variantes.

| Item | Resultado |
| --- | --- |
| Texto | Vivo, um objeto de texto por bloco, Outfit instalada no sistema |
| Tamanho | 1080 × 1350 só com `crop: "crop"` no `file.place`; sem ele, o padrão de linhas vaza e a lâmina encolhe |
| Foto pontilhada e ícones | Iguais ao gerador |
| Logos (filtro `#pinta`) | Cor certa em LInA, IAUD e UFC |
| PPGAU+D | O SVG usa máscara e `feColorMatrix`: some o "+" e o texto pequeno quebra |

Correção, só no script de variantes: as logos do PPGAU+D entram como PNG já pintado. O gerador não muda.
