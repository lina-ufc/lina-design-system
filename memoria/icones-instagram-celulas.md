---
name: icones-instagram-celulas
description: Última lâmina do carrossel do Instagram: curtir, comentar, compartilhar e salvar desenhados por células, em contorno; exceção ao Phosphor
type: regra
---

Decisão do usuário (2026-12-14): a última lâmina do carrossel do Instagram traz só os quatro
ícones (curtir, comentar, compartilhar, salvar), grandes, ao centro, como nos templates antigos.
Os ícones são desenhados por células do sistema, em contorno: grade de 14 células, traço de 2
(`LinaGeometry.outlinePath`). Leem a 55 px na tela do celular.

Exceção a [icones-phosphor](icones-phosphor.md), que vale para o resto do sistema. Rejeitados
aqui: Phosphor, contorno de 1 célula na grade 9 (fino e serrilhado), versão cheia (no Instagram,
ícone cheio indica que o post já foi curtido ou salvo).

Bitmaps: opção B em `.superpowers/sdd/01-artefato/spike/icones.html`.
