---
name: claude-marketplace-https
description: No Claude Code, marketplace do plugin entra pela URL https, não pelo atalho dono/repo
type: regra
---

`claude plugin marketplace add lina-ufc/lina-design-system` (atalho dono/repo) clona por SSH (`git@github.com:…`); aluno sem chave SSH no GitHub falha. A página usa `https://github.com/lina-ufc/lina-design-system.git`, testado em config isolada em 2026-11-29. Codex e Antigravity já clonam por https com o atalho/URL da página.
