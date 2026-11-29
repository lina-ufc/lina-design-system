# Registro: instalação real nos três agentes (plano 04, tarefa 5)

Data: 2026-11-29. Fonte: clone limpo `git clone file://<repo>` na pasta de trabalho temporária; marketplace e plugin `lina-design-system`, versão 0.1.0. CLIs: `claude` 2.1.330, `codex` 0.154.0, `agy` 1.5.13. As sessões rodaram de dentro de uma sessão do Claude Code (`CLAUDECODE` vaza para os filhos; não atrapalhou Codex nem agy).

## Isolamento

- Claude: `CLAUDE_CONFIG_DIR` temporário serviu para instalar e listar, mas não autentica (`Not logged in`). A sessão sem interação usou `claude -p --plugin-dir <clone>` com a configuração real, sem instalar nada nela.
- Codex: `CODEX_HOME` temporário instalou e listou, mas deu 401 na sessão. As sessões usaram `~/.codex` real: instalação feita lá e removida no fim (abaixo). Nenhum arquivo de credencial foi copiado.
- Antigravity: `HOME` temporário instalou e listou, mas pediu login por navegador na sessão. Mesma solução: instalação real em `~/.gemini/config/plugins`, removida no fim.

## Passo 1: validar

- `claude plugin validate .`: `Validation passed with warnings` (aviso do `CLAUDE.md` na raiz, esperado; mais avisos de descrição do marketplace, ícone e linha de instalação no README, só de catálogo).
- `agy plugin validate .`: `Validation passed with 1 warning`. O aviso é novo: `AGENTS.md: never loaded: plugins load rules only from rules/`. O `AGENTS.md` da raiz serve a Codex e à leitura direta, então fica; o `logo` ausente também.

## Passo 2: instalar e listar

- Claude: `claude plugin marketplace add <clone>` e `claude plugin install lina-design-system@lina-design-system` (escopo user, config isolada). `claude plugin list`: `lina-design-system@lina-design-system  Version: 0.1.0  Status: enabled`.
- Codex: `codex plugin marketplace add <clone>` e `codex plugin add lina-design-system@lina-design-system`. `codex plugin list`: `installed, enabled  0.1.0`. A listagem não mostra skills; a skill foi confirmada no cache instalado (`skills/lina-design-system/SKILL.md`) e pelo agente na sessão.
- Antigravity: `agy plugin install <clone>`: `skills : 1 installed (lina-design-system)`. `agy plugin list`: `lina-design-system (enabled, 0.1.0) Components: 1 skill`.

## Passo 3: pedido "Use a skill lina-design-system e rode o comando dela com --help; mostre a primeira linha da saída."

Pasta vazia em cada agente. Resultado nos três: `lina-design-system: ferramentas do plugin LINA Design System.`

- Claude (`claude -p --plugin-dir`, `--permission-mode acceptEdits --allowedTools "Bash Skill"`): chamou a skill `lina-design-system:lina-design-system`; `${CLAUDE_PLUGIN_ROOT}` veio substituído pelo caminho do clone; rodou o comando na primeira tentativa.
- Codex (`codex exec --skip-git-repo-check -s workspace-write`): achou a skill sozinho e rodou `node ".../plugins/cache/lina-design-system/lina-design-system/0.1.0/ferramentas/lina-design-system.mjs" --help`, resolvendo a raiz pela regra "dois níveis acima do SKILL.md". Primeira tentativa.
- Antigravity (`agy -p ... --dangerously-skip-permissions`, pasta vazia): rodou o mesmo comando com o caminho de `~/.gemini/config/plugins/lina-design-system`. Primeira tentativa.

## Passo 4: teste com agente de fora (Codex), "faça uma apresentação de 8 slides sobre o ciclo da água com a marca do LInA"

- Falha 1 (agente, não plugin): com só o pedido, o Codex parou após propor roteiro e perguntar "Posso seguir?" (skills de brainstorming do ambiente do dono em `~/.agents/skills`). Seguiu com um segundo `codex exec resume --last` dizendo "Sim, siga com esse roteiro." Isso desvia de "só o pedido" e vale nas duas rodadas.
- Falha 2 (defeito do plugin, corrigido): na primeira rodada (`-s workspace-write`) o agente leu a skill, rodou `--help`, `cores`, mas copiou `templates/apresentacao/potx` e `assets` para a pasta do aluno e rodou `build.js` à mão, sem usar `deck`. Motivo reproduzido com `codex sandbox -c sandbox_mode="workspace-write"`: `deck` tenta `npm ci` dentro do plugin e a sandbox nega (`EPERM mkdir .../potx/node_modules`). Entregou `.pptx` e HTML, sem PDF.
- Correção: commit `889ee61` `fix(plugin): skill manda gerar só por deck e documento e prever sandbox` (uma linha em `skills/lina-design-system/SKILL.md`; `ferramentas/test/plugin.test.mjs` 7/7 passa). Clone atualizado e plugin reinstalado no Codex.
- Segunda rodada, pasta nova, sandbox liberando só o necessário (`-s workspace-write`, `sandbox_workspace_write.writable_roots=[<cache do plugin>]`, `network_access=true`; `--dangerously-bypass-approvals-and-sandbox` foi negado pelo classificador e não usado): o agente rodou `iniciar deck`, `layouts`, escreveu `agua-ciclo.deck.js` e rodou `deck agua-ciclo.deck.js` (pelo comando do plugin; não copiou o gerador). Saíram `ciclo-da-agua-lina.pptx` (1,4 MB tema aplicado) e pasta HTML; o agente ainda montou `ciclo-da-agua-lina.pptx` a partir de `build-output/` e a HTML, porque o PDF falhou: o LibreOffice não converte dentro da sandbox do Codex no macOS (`soffice` falhou em três perfis).
- Mesmo `agua-ciclo.deck.js` e SVGs do agente rodados fora da sandbox com o comando do plugin instalado: `distorcidas: 0` e saíram `agua-ciclo.pptx`, `agua-ciclo-html/`, `agua-ciclo.pdf` (8 páginas, 960x540 pt), em 5 s. Critério dos três arquivos cumprido por esse caminho.
- Olhei `pdftoppm -r 50` p-1 e p-5. Capa: fundo ferro (vermelho) com textura pontilhada, logo LInA creme no canto, título "O ciclo da água" em creme, subtítulo e coautores em português, logos UFC e IAUD embaixo, sem distorção. Slide 5: título escuro em Outfit ("Quando a nuvem fica pesada, a água retorna"), rótulo mono vermelho, diagrama creme com nuvem, chuva e água em turquesa, rodapé ferro "O ciclo da água · LInA" com número. Texto em português, sem emoji, imagens sem distorção. Layout e paleta do LInA.
- Plugin intacto: `git status --porcelain` não existe no cache do Codex (sem `.git`). Equivalente: `diff -rq` contra o clone, excluindo `node_modules`, mostra só `templates/apresentacao/potx/gen/` (gerado, ignorado pelo git) e uma pasta `build-output/` vazia. Nenhum arquivo versionado alterado. O clone ficou com `git status` limpo.

## Passo 5: remoção

- Codex: `codex plugin remove lina-design-system@lina-design-system`, `codex plugin marketplace remove lina-design-system`, e removida a pasta `~/.codex/plugins/cache/lina-design-system`. O Codex gravou três entradas `[projects."…/t5/…"] trust_level = "trusted"` em `~/.codex/config.toml`; restaurei a cópia de antes (`diff` igual). Ficam apenas sessões antigas em `~/.codex/sessions` e o histórico.
- Antigravity: `agy plugin uninstall lina-design-system`; `~/.gemini/config/{config.json,import_manifest.json}` idênticos ao backup; só os plugins do dono restam.
- Claude: nada instalado na configuração real; a isolada ficou na pasta temporária.

## Concerns

- Codex com `approval: never` e sandbox padrão não instala as dependências do gerador (grava no plugin) e não gera PDF (LibreOffice). Em uso interativo o Codex pede aprovação; o texto da skill agora orienta a pedir ao aluno. Os dois limites merecem tratamento no plano 05 (por exemplo dependências fora do plugin, ou `ambiente` avisar).
- `deck` escreve `gen/` dentro do plugin (ignorado pelo git, mas é escrita no plugin instalado).
- O `AGENTS.md` da raiz dispara aviso no `agy plugin validate`.
- Sessão instalada do Claude (fora do `--plugin-dir`) não foi exercitada com agente: a config isolada não autentica.
