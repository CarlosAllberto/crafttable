import { useAppStore } from '@/store'
import { joinPath } from '@/lib/path'
import { readWorktreeFileContent } from '@/runtime/files/reads/runtime-file-read-client'
import { buildWorkspaceFileContext } from '@/runtime/files/workspace-file-host-routing'
import { runQuickCommandInNewTab } from '@/lib/terminal/quick-commands/run-quick-command-in-new-tab'
import { focusTerminalTabSurface } from '@/components/terminal-pane/input/focus/focus-terminal-tab-surface'
import { getIndexedWorktreeMap } from '@/store/slices/worktrees/listing/worktree-catalog-index'
import {
  selectFolderWorkspaces,
  selectWorktreesByRepo
} from '@/store/workspaces/catalog/workspace-record-fields'
import { parseWorkspaceKey } from '../../../../shared/workspace/identity/workspace-scope'
import { getRepoIdFromWorktreeId } from '../../../../shared/worktree/id'
import { detectDevCommand } from './detect-dev-command'

const PLAY_LABEL = 'Play'

export function playCommandKey(worktreeId: string): string {
  return parseWorkspaceKey(worktreeId)?.type === 'folder'
    ? worktreeId
    : getRepoIdFromWorktreeId(worktreeId)
}

function workspacePath(worktreeId: string): string | undefined {
  const state = useAppStore.getState()
  const key = parseWorkspaceKey(worktreeId)
  return key?.type === 'folder'
    ? selectFolderWorkspaces(state).find((folder) => folder.id === key.folderWorkspaceId)
        ?.folderPath
    : getIndexedWorktreeMap(selectWorktreesByRepo(state)).get(worktreeId)?.path
}

export function detectWorkspaceDevCommand(worktreeId: string): Promise<string | null> {
  const root = workspacePath(worktreeId)
  if (!root) {
    return Promise.resolve(null)
  }
  const context = buildWorkspaceFileContext(worktreeId, root)
  return detectDevCommand(async (relativePath) => {
    try {
      return (await readWorktreeFileContent(context, joinPath(root, relativePath))).content
    } catch {
      return null
    }
  })
}

/** Runs the command in the terminal panel; a still-running Play terminal is shown instead of doubled. */
export async function playWorkspace(worktreeId: string): Promise<'started' | 'no-command'> {
  const custom = useAppStore.getState().settings?.playCommands?.[playCommandKey(worktreeId)]
  const command = custom || (await detectWorkspaceDevCommand(worktreeId))
  if (!command) {
    return 'no-command'
  }
  const state = useAppStore.getState()
  const previous = state.tabsByWorktree[worktreeId]?.find(
    (tab) => tab.quickCommandLabel === PLAY_LABEL
  )
  if (previous) {
    const ptyIds = state.ptyIdsByTabId[previous.id] ?? []
    const running = await Promise.all(ptyIds.map((id) => window.api.pty.hasChildProcesses(id)))
    const unified = state.unifiedTabsByWorktree[worktreeId]?.find(
      (tab) => tab.entityId === previous.id
    )
    if (running.some(Boolean) && unified) {
      state.focusGroup(worktreeId, unified.groupId)
      state.activateTab(unified.id, { worktreeId })
      state.setActiveTab(previous.id)
      state.setActiveTabType('terminal', worktreeId)
      focusTerminalTabSurface(previous.id)
      return 'started'
    }
    state.closeTab(previous.id)
  }
  runQuickCommandInNewTab({
    worktreeId,
    command: { id: 'play', label: PLAY_LABEL, command, appendEnter: true }
  })
  return 'started'
}
