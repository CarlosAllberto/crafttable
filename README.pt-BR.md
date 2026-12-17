<div align="center">

<img src="resources/build/icon.png" alt="Ícone do CraftTable" width="128">

# CraftTable

**Uma bancada de desktop para conversar com agentes de código e rodá-los em workspaces paralelos.**

![macOS, Windows, Linux](https://img.shields.io/badge/plataforma-macOS%20%7C%20Windows%20%7C%20Linux-lightgrey)
![Electron](https://img.shields.io/badge/Electron-app-47848F)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6)
![React](https://img.shields.io/badge/React-UI-61DAFB)
[![Licença MIT](https://img.shields.io/badge/licença-MIT-blue)](LICENSE)

[Recursos](#recursos) • [Instalação](#instalação) • [Uso](#uso) • [Como funciona](#como-funciona) • [Limitações](#limitações) • [Desenvolvimento](#desenvolvimento)

<a href="README.md">English</a> • Português

</div>

O CraftTable é um app de desktop para quem trabalha com agentes de código, como Claude Code e Codex. Você pode conversar com um agente em um chat ou rodá-lo em um terminal. Cada tarefa ganha seu próprio workspace, então vários agentes trabalham lado a lado sem mexer nos arquivos uns dos outros.

É um app Electron escrito em TypeScript, com interface em React. Os agentes rodam como processos de CLI de verdade, em terminais ou em uma tela de chat nativa. Os workspaces são worktrees do Git ou pastas comuns. A barra lateral tem três modos: Chat, Code e Canvas.

<p align="center">
  <img src="docs/screenshots/code.png" alt="CraftTable no modo Code, com a lista de workspaces, um agente e o editor" width="100%">
</p>

<p align="center">
  <img src="docs/screenshots/chat.png" alt="Modo Chat com a tela inicial do chat" width="32%">
  <img src="docs/screenshots/bots.png" alt="A página de Bots com avatares redondos em gradiente" width="32%">
  <img src="docs/screenshots/canvas.png" alt="Modo Canvas mostrando a página Em breve" width="32%">
</p>

> [!NOTE]
> O CraftTable é um fork independente do [Orca](https://github.com/stablyai/orca), um projeto open source da Lovecast Inc. (Stably) sob licença MIT. Não é o projeto original e não tem vínculo com ele. O aviso de copyright original continua no [`LICENSE`](LICENSE).

## Recursos

- **Modos Chat | Code | Canvas:** alterne a barra lateral entre os modos, com transições e atalhos. O Canvas é só um espaço reservado por enquanto.
- **Chat com agentes:** converse com Claude Code, Codex e outros agentes de CLI em uma tela de chat nativa, ou mude o mesmo agente para um terminal.
- **Workspaces paralelos:** um worktree do Git por tarefa, para os agentes não se atrapalharem. Workspaces de pasta também funcionam.
- **Bots:** crie bots com avatares redondos feitos de gradientes com grão.
- **Barras de mudança no editor:** barras coloridas na lateral marcam linhas adicionadas, modificadas e removidas. Passe o mouse sobre uma barra para ver o código antigo e o novo em um popup.
- **Popups opacos:** menus e popups usam superfícies sólidas e mais escuras.
- **Revisão e Git:** diffs, notas em linhas alteradas, commits e pull requests dentro do app.
- **Navegador e CLI:** um painel de navegador embutido e uma linha de comando `orca` para automatizar workspaces e terminais.

<p align="center">
  <img src="docs/screenshots/new-bot.png" alt="O diálogo de novo bot com um avatar em gradiente" width="49%">
  <img src="docs/screenshots/gutter.png" alt="A lateral do editor com barras de mudança e o popup de código antigo e novo" width="49%">
</p>

## Instalação

Ainda não há releases compiladas do CraftTable. Compile a partir do código-fonte.

### Compilar a partir do código-fonte

Requisitos:

- Node 24
- pnpm, na versão de `packageManager` no [`package.json`](package.json)
- Bun, na versão de [`config/.bun-version`](config/.bun-version)
- Um toolchain C++ e Python 3, porque o `pnpm install` compila módulos nativos como o `node-pty`
  - **macOS:** Xcode Command Line Tools (`xcode-select --install`)
  - **Windows:** Visual Studio Build Tools com a carga "Desktop development with C++"
  - **Linux:** `build-essential` e as bibliotecas do Electron, veja [`docs/development.md`](docs/development.md)

```bash
git clone https://github.com/CarlosAllberto/crafttable.git
cd crafttable
pnpm install
pnpm -C mobile install --frozen-lockfile
pnpm dev
```

Para empacotar o app para o seu sistema:

```bash
pnpm build:mac     # macOS
pnpm build:win     # Windows
pnpm build:linux   # Linux, precisa do Docker rodando
```

## Uso

No Windows e no Linux, <kbd>Cmd</kbd> é <kbd>Ctrl</kbd> e <kbd>Opt</kbd> é <kbd>Alt</kbd>.

| Ação                                                | Como                                                      |
| --------------------------------------------------- | --------------------------------------------------------- |
| Modo anterior da barra lateral (Chat, Code, Canvas) | <kbd>Cmd</kbd> <kbd>Opt</kbd> <kbd>←</kbd>                |
| Próximo modo da barra lateral                       | <kbd>Cmd</kbd> <kbd>Opt</kbd> <kbd>→</kbd>                |
| Novo chat (no modo Chat)                            | <kbd>Cmd</kbd> <kbd>N</kbd>                               |
| Novo workspace (no modo Code)                       | <kbd>Cmd</kbd> <kbd>N</kbd>                               |
| Alternar entre o chat e o terminal                  | <kbd>Cmd</kbd> <kbd>Shift</kbd> <kbd>J</kbd> no macOS     |
| Nova aba de terminal                                | <kbd>Cmd</kbd> <kbd>T</kbd>                               |
| Ir para arquivo                                     | <kbd>Cmd</kbd> <kbd>P</kbd>                               |
| Ver o código antigo de uma linha alterada           | Passe o mouse sobre a barra colorida na lateral do editor |

Todos os atalhos podem ser mudados nas configurações.

## Como funciona

```
src/
  main/       Processo principal do Electron: agentes, git, bots, terminais, IPC
  preload/    Ponte entre o processo principal e o renderer
  renderer/   Interface em React: barra lateral, chat, editor, bots
  shared/     Tipos e atalhos usados pelos dois lados
  cli/        A ferramenta de linha de comando
  packages/   Pacotes do workspace
cloud/        Serviços de conectores e relay
mobile/       App companheiro para celular
native/       Helpers nativos
docs/         Notas de desenvolvimento e guia de estilo
```

- **Processo principal:** inicia as CLIs dos agentes em PTYs, gerencia worktrees do Git e guarda o estado do app.
- **Renderer:** os modos da barra lateral ficam em [`src/renderer/src/components/sidebar/chat-mode`](src/renderer/src/components/sidebar/chat-mode).
- **Atalhos:** os padrões são declarados em [`src/shared/keybindings`](src/shared/keybindings).
- **Barras de mudança do editor:** desenhadas por [`use-monaco-git-gutter.ts`](src/renderer/src/components/editor/blame/use-monaco-git-gutter.ts) sobre o Monaco.

## Limitações

- O Canvas é só uma página "Em breve" por enquanto.
- O modo Chat funciona só na máquina local. Hosts pareados ainda não têm modo Chat.
- Não há releases compiladas. É preciso compilar a partir do código-fonte.
- O conector do Slack na nuvem ainda mostra imagens antigas.
- Alguns nomes internos, como o comando `orca` e o perfil `orca-dev`, ainda vêm do projeto original.
- O empacotamento no Linux precisa do Docker rodando.

## Desenvolvimento

Rode `pnpm dev` para abrir o app com hot reload. Em um worktree do Git ele usa perfil e portas próprios, então várias instâncias rodam lado a lado.

```bash
pnpm check:changed   # formato, lint, typecheck e testes afetados
pnpm tc:node         # typecheck do processo principal
pnpm tc:web          # typecheck do renderer
```

Mais detalhes em [`docs/development.md`](docs/development.md) e [`docs/STYLEGUIDE.md`](docs/STYLEGUIDE.md).
