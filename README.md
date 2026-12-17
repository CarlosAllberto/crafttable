<div align="center">

<img src="resources/build/icon.png" alt="CraftTable icon" width="128">

# CraftTable

**A desktop workbench to chat with coding agents and run them in parallel workspaces.**

![macOS, Windows, Linux](https://img.shields.io/badge/platform-macOS%20%7C%20Windows%20%7C%20Linux-lightgrey)
![Electron](https://img.shields.io/badge/Electron-app-47848F)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6)
![React](https://img.shields.io/badge/React-UI-61DAFB)
[![License MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[Features](#features) • [Install](#install) • [Usage](#usage) • [How it works](#how-it-works) • [Limitations](#limitations) • [Development](#development)

English • <a href="README.pt-BR.md">Português</a>

</div>

CraftTable is a desktop app for people who work with coding agents such as Claude Code and Codex. You can talk to an agent in a chat, or run it in a terminal. Each task gets its own workspace, so several agents can work side by side without touching each other's files.

It is an Electron app written in TypeScript with a React interface. Agents run as real CLI processes in terminals or in a native chat view. Workspaces are Git worktrees or plain folders. The sidebar has three modes: Chat, Code and Canvas.

<p align="center">
  <img src="docs/screenshots/code.png" alt="CraftTable in Code mode with the workspace list, an agent and the editor" width="100%">
</p>

<p align="center">
  <img src="docs/screenshots/chat.png" alt="Chat mode with the chat landing screen" width="32%">
  <img src="docs/screenshots/bots.png" alt="The Bots page with round gradient avatars" width="32%">
  <img src="docs/screenshots/canvas.png" alt="Canvas mode showing the coming soon page" width="32%">
</p>

> [!NOTE]
> CraftTable is an independent fork of [Orca](https://github.com/stablyai/orca), an open source project by Lovecast Inc. (Stably) under the MIT license. It is not the upstream project and is not affiliated with it. The original copyright notice stays in [`LICENSE`](LICENSE).

## Features

- **Chat | Code | Canvas modes:** switch the sidebar between modes, with transitions and shortcuts. Canvas is a placeholder for now.
- **Agent chat:** talk to Claude Code, Codex and other CLI agents in a native chat view, or switch the same agent to a terminal.
- **Parallel workspaces:** one Git worktree per task, so agents do not step on each other. Folder workspaces work too.
- **Bots:** create bots with round avatars made of grainy gradients.
- **Change bars in the editor:** colored bars in the gutter mark added, modified and deleted lines. Hover a bar to see the old and the new code in a popup.
- **Opaque popups:** menus and popups use solid, darker surfaces.
- **Review and Git:** diffs, notes on changed lines, commits and pull requests from inside the app.
- **Browser and CLI:** a built-in browser pane and an `orca` command line for scripting workspaces and terminals.

<p align="center">
  <img src="docs/screenshots/new-bot.png" alt="The new bot dialog with a gradient avatar" width="49%">
  <img src="docs/screenshots/gutter.png" alt="The editor gutter with change bars and the old and new code popup" width="49%">
</p>

## Install

There are no prebuilt releases of CraftTable yet. Build it from source.

### Build from source

Requirements:

- Node 24
- pnpm, at the version in `packageManager` in [`package.json`](package.json)
- Bun, at the version in [`config/.bun-version`](config/.bun-version)
- A C++ toolchain and Python 3, because `pnpm install` compiles native modules such as `node-pty`
  - **macOS:** Xcode Command Line Tools (`xcode-select --install`)
  - **Windows:** Visual Studio Build Tools with the "Desktop development with C++" workload
  - **Linux:** `build-essential` and Electron's libraries, see [`docs/development.md`](docs/development.md)

```bash
git clone https://github.com/CarlosAllberto/crafttable.git
cd crafttable
pnpm install
pnpm -C mobile install --frozen-lockfile
pnpm dev
```

To package the app for your system:

```bash
pnpm build:mac     # macOS
pnpm build:win     # Windows
pnpm build:linux   # Linux, needs a running Docker daemon
```

## Usage

On Windows and Linux, <kbd>Cmd</kbd> is <kbd>Ctrl</kbd> and <kbd>Opt</kbd> is <kbd>Alt</kbd>.

| Action                                     | How                                                   |
| ------------------------------------------ | ----------------------------------------------------- |
| Previous sidebar mode (Chat, Code, Canvas) | <kbd>Cmd</kbd> <kbd>Opt</kbd> <kbd>←</kbd>            |
| Next sidebar mode                          | <kbd>Cmd</kbd> <kbd>Opt</kbd> <kbd>→</kbd>            |
| New chat (in Chat mode)                    | <kbd>Cmd</kbd> <kbd>N</kbd>                           |
| New workspace (in Code mode)               | <kbd>Cmd</kbd> <kbd>N</kbd>                           |
| Switch between Chat UI and terminal        | <kbd>Cmd</kbd> <kbd>Shift</kbd> <kbd>J</kbd> on macOS |
| New terminal tab                           | <kbd>Cmd</kbd> <kbd>T</kbd>                           |
| Go to file                                 | <kbd>Cmd</kbd> <kbd>P</kbd>                           |
| See old code for a changed line            | Hover the colored bar in the editor gutter            |

All shortcuts can be changed in the settings.

## How it works

```
src/
  main/       Electron main process: agents, git, bots, terminals, IPC
  preload/    Bridge between main and renderer
  renderer/   React interface: sidebar, chat, editor, bots
  shared/     Types and keybindings used by both sides
  cli/        The command line tool
  packages/   Workspace packages
cloud/        Connector and relay services
mobile/       Mobile companion app
native/       Native helpers
docs/         Development notes and style guide
```

- **Main process:** starts agent CLIs in PTYs, manages Git worktrees and keeps app state.
- **Renderer:** the sidebar modes live in [`src/renderer/src/components/sidebar/chat-mode`](src/renderer/src/components/sidebar/chat-mode).
- **Keybindings:** defaults are declared in [`src/shared/keybindings`](src/shared/keybindings).
- **Editor change bars:** drawn by [`use-monaco-git-gutter.ts`](src/renderer/src/components/editor/blame/use-monaco-git-gutter.ts) on top of Monaco.

## Limitations

- Canvas is only a "Coming soon" page for now.
- Chat mode works with the local machine only. Paired hosts have no Chat mode yet.
- There are no prebuilt releases. You need to build from source.
- The cloud Slack connector still shows old images.
- Some internal names, such as the `orca` command and the `orca-dev` profile, still come from the original project.
- Linux packaging needs a running Docker daemon.

## Development

Run `pnpm dev` to start the app with hot reload. In a linked Git worktree it uses its own profile and ports, so instances run side by side.

```bash
pnpm check:changed   # format, lint, typecheck and affected tests
pnpm tc:node         # typecheck the main process
pnpm tc:web          # typecheck the renderer
```

More details in [`docs/development.md`](docs/development.md) and [`docs/STYLEGUIDE.md`](docs/STYLEGUIDE.md).
