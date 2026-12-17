import type { AppState } from '@/store/types'
import { isChatsGroup } from '../../../../../shared/project/groups/chats-group'

/** Chat mode strips the Code chrome (run/terminal buttons, extra right-sidebar tabs). */
export const selectIsChatMode = (state: Pick<AppState, 'sidebarBody'>): boolean =>
  state.sidebarBody === 'chat'

/** A chat conversation lives in a folder workspace inside the Chats group. */
export function isChatConversationWorkspace(
  state: Pick<AppState, 'folderWorkspaces' | 'projectGroups'>,
  worktreeId: string | null | undefined
): boolean {
  if (!worktreeId?.startsWith('folder:')) {
    return false
  }
  const workspace = state.folderWorkspaces.find((entry) => entry.id === worktreeId.slice(7))
  return workspace
    ? state.projectGroups.some(
        (group) => group.id === workspace.projectGroupId && isChatsGroup(group)
      )
    : false
}
