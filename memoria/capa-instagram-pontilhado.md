---
name: capa-instagram-pontilhado
description: Capa do carrossel do Instagram usa pontilhado puro em 4 tons de uma cor, célula menor; misturas e monocromático com linhas rejeitados
type: regra
---

Decisão do usuário (2026-12-14): a foto de fundo da capa do carrossel do Instagram usa o
pontilhado puro em 4 tons de uma só cor oficial, com célula menor (cerca de 230 colunas na
lâmina de 1080 px).

Como funciona: o papel é a cor do fundo (tom 0); por cima, três camadas de pontilhado
(`LinaImage.process`, modo `dither`) da mesma foto com brilho deslocado (-0,3, 0,05 e 0,4),
nos tons 1, 2 e 3. Tons derivados do fundo: nos fundos escuros, escurecer 22, 44 e 66%; nos
claros, misturar 15, 30 e 45% de umbro. O mais claro é o próprio fundo, então o texto mantém
contraste sobre toda a foto. Fotos internas (depois da capa) ficam sem filtro.

Rejeitados: pontilhado com célula maior (130 colunas); faixas posterizadas por baixo com
pontilhado por cima (mistura de estilos); monocromático contínuo com o padrão em linhas por cima.
Separar o tom por faixas de um único dither não basta: o ponto varia de tamanho, não de cor, e
só dois tons aparecem.

Rascunho de referência: `.superpowers/sdd/01-artefato/spike/index.html` (função `pontilhada4`).
