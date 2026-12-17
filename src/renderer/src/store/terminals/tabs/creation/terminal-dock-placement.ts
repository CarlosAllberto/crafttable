import type { AppState } from '../../../types'
import type { TabSplitTarget } from '../../../slices/tabs/tabs-slice-contract'
import { FLOATING_TERMINAL_WORKTREE_ID } from '../../../../../../shared/workspace/identity/floating-workspace-id'

type TerminalDockState = Pick<
  AppState,
  | 'settings'
  | 'groupsByWorktree'
  | 'activeGroupIdByWorktree'
  | 'unifiedTabsByWorktree'
  | 'tabsByWorktree'
>

/** A pane holding shell terminals and nothing else; agent terminals count as chats. */
export function isShellTerminalGroup(
  state: Pick<AppState, 'unifiedTabsByWorktree' | 'tabsByWorktree'>,
  worktreeId: string,
  groupId: string
): boolean {
  const owned = (state.unifiedTabsByWorktree[worktreeId] ?? []).filter(
    (tab) => tab.groupId === groupId
  )
  return (
    owned.length > 0 &&
    owned.every(
      (tab) =>
        tab.contentType === 'terminal' &&
        !(state.tabsByWorktree[worktreeId] ?? []).some(
          (terminal) => terminal.id === tab.entityId && terminal.launchAgent
        )
    )
  )
}

/** Where a new shell terminal goes: an existing terminal-only pane, or a new one below/right of the source. */
export function resolveTerminalDockPlacement(
  state: TerminalDockState,
  worktreeId: string,
  sourceGroupId?: string
): { groupId?: string; split?: TabSplitTarget } {
  if (worktreeId === FLOATING_TERMINAL_WORKTREE_ID) {
    return { groupId: sourceGroupId }
  }
  const groups = state.groupsByWorktree[worktreeId] ?? []
  const wantedId = sourceGroupId ?? state.activeGroupIdByWorktree[worktreeId]
  const source = groups.find((group) => group.id === wantedId) ?? groups[0]
  // The terminal panel floats, so even an empty pane keeps its place and the terminal gets its own.
  if (!source) {
    return { groupId: sourceGroupId }
  }
  const isDock = (groupId: string): boolean => isShellTerminalGroup(state, worktreeId, groupId)
  const dock = isDock(source.id) ? source : groups.find((group) => isDock(group.id))
  if (dock) {
    return { groupId: dock.id }
  }
  return { split: { sourceGroupId: source.id, splitDirection: 'down', spanAll: true } }
}
