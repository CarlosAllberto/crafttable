import { useAppStore } from '../../store/index'
import { dispatchWorkspaceTabCommand } from '@/lib/workspace/tabs/workspace-tab-commands'
import {
  findBrowserGroupId,
  GLOBAL_BROWSER_WORKTREE_ID,
  useBrowserMode
} from '@/store/browser-mode/browser-mode'

/** Cmd/Ctrl+W outside a page: closes the open browser's active tab; false when the browser is not showing. */
export function closeActiveBrowserModeTab(): boolean {
  if (useBrowserMode.getState().openWorktreeId !== GLOBAL_BROWSER_WORKTREE_ID) {
    return false
  }
  const state = useAppStore.getState()
  const groupId = findBrowserGroupId(state, GLOBAL_BROWSER_WORKTREE_ID)
  const tabId = state.groupsByWorktree[GLOBAL_BROWSER_WORKTREE_ID]?.find(
    (group) => group.id === groupId
  )?.activeTabId
  if (!tabId) {
    return false
  }
  dispatchWorkspaceTabCommand({
    type: 'close',
    target: { kind: 'tab', worktreeId: GLOBAL_BROWSER_WORKTREE_ID, tabId }
  })
  return true
}
