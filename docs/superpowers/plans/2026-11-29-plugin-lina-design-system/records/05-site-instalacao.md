# Registro: instalação a partir do GitHub (plano 05, tarefa 5, steps 2 e 3)

Data: 2026-11-29. Fonte: `lina-ufc/lina-design-system` no GitHub (HEAD `9f367ea`), plugin `lina-design-system` versão 0.1.0 (`plugin.json`). CLIs: `claude` 2.1.330, `codex` 0.154.0, `agy` 1.5.20. Comandos copiados da página (`capitulos/recursos/2-para-agentes.html`, h3 `instalar`); o do Claude Code, em equivalente CLI (`claude plugin marketplace add …`, `claude plugin install …`).

## Isolamento

- Claude: `CLAUDE_CONFIG_DIR` temporário (`t5/cc`) para instalar e listar. A sessão usou a configuração real com `--plugin-dir` na cópia instalada, sem instalar nada nela.
- Codex: `CODEX_HOME` temporário (`t5/codexhome`). Como a sessão do relatório rodou no Claude Code, o Codex só instalou e listou, então não foi preciso usar `~/.codex` nem fazer backup.
- Antigravity: `HOME` temporário (`t5/agyhome`), mesma razão. `~/.gemini/config` não foi tocado.
- Nenhuma credencial copiada. Conferido no fim: `~/.codex/plugins/cache` e `~/.gemini/config/plugins` sem `lina-design-system`.

## Instalar e listar

- Claude: `claude plugin marketplace add lina-ufc/lina-design-system` (clonou `git@github.com:lina-ufc/lina-design-system.git`, ver Concerns) e `claude plugin install lina-design-system@lina-design-system`. `claude plugin list`: `lina-design-system@lina-design-system  Version: 0.1.0  Scope: user  Status: enabled`.
- Codex: `codex plugin marketplace add lina-ufc/lina-design-system` (`https://github.com/lina-ufc/lina-design-system.git`) e `codex plugin add lina-design-system@lina-design-system`. `codex plugin list`: `lina-design-system@lina-design-system  installed, enabled  0.1.0`.
- Antigravity: `agy plugin install https://github.com/lina-ufc/lina-design-system`: `skills : 1 installed (lina-design-system)`. `agy plugin list`: `lina-design-system (enabled, 0.1.0)  Components: 1 skill`.

Os três mostram 0.1.0, igual ao `plugin.json`.

## Pedido do relatório

Pasta vazia `t5/work`. `claude -p "faça um relatório de duas páginas sobre o ciclo da água com a marca do LInA" --plugin-dir <cópia instalada> --permission-mode acceptEdits --allowedTools "Bash Skill"` (o prompt vem antes de `--allowedTools`; depois dele a CLI o lê como valor da flag). Saíram, na primeira tentativa:

- `t5/work/ciclo-da-agua.docx` (490 KB), `t5/work/ciclo-da-agua.pdf` (77 KB, A4, 3 páginas), `t5/work/ciclo-da-agua.documento.js` (arquivo para editar).
- O agente usou o modelo `relatorio`, que sempre inclui capa: a capa mais duas páginas de texto, com tabela. Disse isso na resposta e ofereceu cortar. O número de páginas do PDF (3) não bate com "duas páginas" se a capa contar.
- PNG para olhar: `t5/png-relatorio-1.png` (capa), `png-relatorio-2.png`, `png-relatorio-3.png` (`pdftoppm -r 50`).

## Plugin intacto

Foto da cópia instalada antes (`t5/before`) e `diff -rq before <cópia> -x node_modules`: sem diferença. `find -newer` do marcador, excluindo `node_modules`: nada. Só apareceram `templates/apresentacao/potx/node_modules` e `templates/documento-a4/word/node_modules`, permitidos. O relatório inteiro foi escrito na pasta de trabalho. Resultado: intacto.

## Remoção

Não houve instalação na configuração real: nada a remover nem restaurar. As configurações isoladas ficam na pasta temporária (`t5/cc`, `t5/codexhome`, `t5/agyhome`) para o controlador apagar.

## Concerns

- O `claude plugin marketplace add lina-ufc/lina-design-system` (forma abreviada da página) clonou por SSH (`git@github.com:…`). Aluno sem chave SSH cadastrada no GitHub falha. Correção sugerida na página: usar `https://github.com/lina-ufc/lina-design-system.git` no Claude Code (`/plugin marketplace add https://github.com/lina-ufc/lina-design-system.git`), ou avisar. Não testado o caso sem chave; aqui a chave do dono existe.
- "Duas páginas" saem em três com a capa do modelo `relatorio`. Se o pedido deve dar duas páginas no total, a skill precisa dizer ao agente para perguntar ou avisar (o agente avisou por conta própria).
- Codex e Antigravity foram exercitados só até instalar e listar a partir do GitHub; a sessão com pedido real foi só no Claude Code (o Codex/Antigravity rodaram o pedido no plano 04).
- O aviso `Warning: this sign-in can end at any time from now until 2026-12-02` do Claude Code vem da conta do dono, não do plugin.

## Correção depois do registro

- Defeito 1 confirmado: o clone do marketplace do Claude Code ficou com `origin git@github.com:lina-ufc/lina-design-system.git`. Codex e Antigravity clonaram por https.
- `claude plugin marketplace add https://github.com/lina-ufc/lina-design-system.git` em config isolada: marketplace adicionado, `claude plugin install lina-design-system@lina-design-system` ok, `origin` https.
- Página e teste passam a usar a URL https no comando `/plugin marketplace add` (desvio do literal da spec, por esse motivo). Memória: `memoria/claude-marketplace-https.md`.
- Página publicada (Step 1) conferida pelo controlador antes da instalação: links da 12.2 e 12.3 respondem 200, âncoras existem, 375 px sem rolagem horizontal.
- PNG do relatório olhadas pelo controlador: capa com logo LInA, título "O ciclo da água", rodapé institucional; página 2 em duas colunas com títulos numerados em Outfit, tabela de reservatórios com fonte. Sem distorção.
