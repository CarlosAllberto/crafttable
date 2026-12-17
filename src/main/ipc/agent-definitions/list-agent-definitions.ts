import { ipcMain, shell, type IpcMainInvokeEvent } from 'electron'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import type {
  AgentDefinition,
  AgentDefinitionList
} from '../../../shared/agent-definitions/agent-definition'
import { summarizeSkillMarkdown } from '../../../shared/skills/discovery/skill-metadata'
import type { Store } from '../../persistence/loading-store/store'
import { isLocalRepo } from '../../wsl/filesystem/wsl-drive-unc-project-scope'
import { isFullTrustWindowSender } from '../../window/app-window-registry'
import { isAgentFile } from './agent-file-guard'

async function readAgents(root: string, project: string | null): Promise<AgentDefinition[]> {
  const folder = join(root, '.claude', 'agents')
  // A missing folder just means no agents there.
  const files = await readdir(folder, { recursive: true }).catch(() => [])
  const agents = await Promise.all(
    files
      .filter((file) => file.endsWith('.md'))
      .map(async (file): Promise<AgentDefinition | null> => {
        const path = join(folder, file)
        // A repo can link to any file on disk; never show what lives outside it.
        if (!(await isAgentFile(path, root, project !== null))) {
          return null
        }
        const content = await readFile(path, 'utf8').catch(() => null)
        if (content === null) {
          return null
        }
        const { name, description } = summarizeSkillMarkdown(content)
        return {
          name: name ?? basename(file, '.md'),
          description: description ?? '',
          path,
          content,
          project
        }
      })
  )
  return agents.filter((agent) => agent !== null).sort((a, b) => a.name.localeCompare(b.name))
}

type AgentRoot = { root: string; project: string | null }

function agentRoots(store: Store): AgentRoot[] {
  return [
    { root: homedir(), project: null },
    ...store
      .getRepos()
      .filter((repo) => isLocalRepo(repo) && repo.path !== homedir())
      .map((repo) => ({ root: repo.path, project: repo.displayName }))
  ]
}

function assertTrustedSender(event: IpcMainInvokeEvent): void {
  if (!isFullTrustWindowSender(event.sender)) {
    throw new Error('Unauthorized agent definitions IPC sender')
  }
}

async function assertAgentFile(store: Store, path: unknown): Promise<string> {
  if (typeof path === 'string') {
    for (const { root, project } of agentRoots(store)) {
      if (await isAgentFile(path, root, project !== null)) {
        return path
      }
    }
  }
  throw new Error('Not an agent file')
}

// shortcut: this computer only; SSH and runtime hosts need an RPC like skills.discover.
export function registerAgentDefinitionHandlers(store: Store): void {
  ipcMain.handle('agentDefinitions:list', async (event): Promise<AgentDefinitionList> => {
    assertTrustedSender(event)
    const roots = agentRoots(store)
    const lists = await Promise.all(roots.map(({ root, project }) => readAgents(root, project)))
    return {
      agents: lists.flat(),
      folders: roots.map(({ root, project }) => ({
        path: join(root, '.claude', 'agents'),
        project
      }))
    }
  })
  ipcMain.handle(
    'agentDefinitions:save',
    async (event, input: { path: string; content: string; create: boolean }): Promise<void> => {
      assertTrustedSender(event)
      const path = await assertAgentFile(store, input?.path)
      if (typeof input.content !== 'string') {
        throw new Error('Missing agent content')
      }
      await mkdir(dirname(path), { recursive: true })
      // 'wx' keeps a new agent from replacing one with the same name.
      await writeFile(path, input.content, { encoding: 'utf8', flag: input.create ? 'wx' : 'w' })
    }
  )
  ipcMain.handle('agentDefinitions:delete', async (event, path: string): Promise<void> => {
    assertTrustedSender(event)
    await shell.trashItem(await assertAgentFile(store, path))
  })
}
