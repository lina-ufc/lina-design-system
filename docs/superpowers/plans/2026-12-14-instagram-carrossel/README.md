# Carrossel de Instagram LInA

Spec: [`../../specs/2026-12-14-instagram-carrossel-design.md`](../../specs/2026-12-14-instagram-carrossel-design.md)
(aprovada pelo dono em 2026-12-14: abordagem B, gerador por código; só carrossel no feed;
motor + Eventos primeiro; escala de corpos dos templates antigos).

Estado vivo: [`progress.md`](progress.md). Um subplano escrito por vez (`CLAUDE.md` §9).

## Ordem

| # | Subplano | Depende de | Status |
| --- | --- | --- | --- |
| 01 | [Artefato de validação: seis categorias, variantes, zona segura, grade do perfil](01-artefato.md) | — | Escrito |
| 02 | [Motor do gerador e categoria Bolsas (`iniciar post`, `post`, `conferir`)](02-motor-bolsas.md) | 01 aprovado | Feito |
| 03 | [`.vectorcraft` de Bolsas (todas as variantes, release própria)](03-vectorcraft-bolsas.md) | 02 | 4/5, aguardando o dono |
| 04 | Skill (fluxo brainstorm, layouts, geração) e página Redes sociais no site | 02 | Não escrito |
| 05 | Categoria Eventos | 02 | Não escrito |
| 06 | Categoria Notícias | 02 | Não escrito |
| 07 | Categoria Produção acadêmica | 02 | Não escrito |
| 08 | Categoria Projetos | 02 | Não escrito |
| 09 | Categoria Defesas | 02 | Não escrito |

01 termina numa parada: o dono escolhe as variantes no artefato; a escolha entra na spec
antes de escrever o 02. Reels é outro conjunto, depois deste.
