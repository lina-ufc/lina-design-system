---
name: nunca-distorcer-imagens
description: Recortar, nunca esticar; bug do cover no pptxgenjs; rodar ferramentas/_aspecto.mjs
type: regra
---

Nunca distorcer imagens. `sizing: cover` do pptxgenjs estica: recortar com sharp na proporção exata da caixa. `ferramentas/_aspecto.mjs` deve imprimir `distorcidas: 0` em todo build.
