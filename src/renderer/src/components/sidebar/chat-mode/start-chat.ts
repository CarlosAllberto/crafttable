import { useAppStore } from '@/store/index'
import { submitFolderWorkspaceCreate } from '../workspace-creation/folder/folder-workspace-composer-submit'
import { CHATS_GROUP_NAME, isChatsGroup } from '../../../../../shared/project/groups/chats-group'
import type { ProjectGroup } from '../../../../../shared/project/groups/project-group-types'
import type { TuiAgent } from '../../../../../shared/agent-launch/catalog/tui-agent'

async function ensureChatsGroup(): Promise<ProjectGroup | null> {
  const existing = useAppStore.getState().projectGroups.find(isChatsGroup)
  if (existing) {
    return existing
  }
  // shortcut: local host only; paired hosts get no Chat mode yet.
  const parentPath = await window.api.app.getFloatingTerminalCwd({
    path: useAppStore.getState().settings?.floatingTerminalCwd ?? ''
  })
  const group = await window.api.projectGroups.create({
    name: CHATS_GROUP_NAME,
    parentPath,
    createdFrom: 'manual'
  })
  await useAppStore.getState().fetchProjectGroups({ runtimeEnvironmentId: null })
  return group
}

/** Starts a structured chat with `agent` and its first message `note`, read-only unless `options` allow more. */
export async function startChat(
  agent: TuiAgent,
  note = '',
  options: Readonly<Record<string, string>> = {}
): Promise<boolean> {
  const projectGroup = await ensureChatsGroup()
  if (!projectGroup) {
    return false
  }
  const { settings, createFolderWorkspace } = useAppStore.getState()
  return submitFolderWorkspaceCreate({
    projectGroup,
    name: '',
    lastAutoName: '',
    linkedWorkItem: null,
    note,
    quickAgent: agent,
    launchChoice: { agent, route: 'structured-native-chat', requestedSurface: 'chat' },
    chatSessionOptions: { permissionMode: 'ask', ...options },
    autoRenameBranchFromWork: true,
    settings: settings ?? undefined,
    agentCmdOverrides: settings?.agentCmdOverrides,
    setupSupported: true,
    createFolderWorkspace: (input) => createFolderWorkspace(input, { runtimeEnvironmentId: null }),
    onOpenChange: () => {}
  })
}
