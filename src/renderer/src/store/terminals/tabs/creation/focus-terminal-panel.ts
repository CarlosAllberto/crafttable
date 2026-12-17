import { useAppStore } from '@/store'
import { focusTerminalTabSurface } from '@/components/terminal-pane/input/focus/focus-terminal-tab-surface'
import { isShellTerminalGroup } from './terminal-dock-placement'
import { setHiddenTerminalPanel, useHiddenTerminalPanels } from './terminal-panel-visibility'

function findTerminalPanel(worktreeId: string) {
  const state = useAppStore.getState()
  return state.groupsByWorktree[worktreeId]?.find((group) =>
    isShellTerminalGroup(state, worktreeId, group.id)
  )
}

function isPanelShown(worktreeId: string, panelId: string): boolean {
  return (
    useHiddenTerminalPanels.getState()[worktreeId] !== panelId ||
    useAppStore.getState().activeGroupIdByWorktree[worktreeId] === panelId
  )
}

/** The terminal panel's group while it is on screen; new-tab shortcuts only add to it. */
export function shownTerminalPanelId(worktreeId: string): string | null {
  const panel = findTerminalPanel(worktreeId)
  return panel && isPanelShown(worktreeId, panel.id) ? panel.id : null
}

/** A terminal tab inside the tucked-away panel; remounting it on wake must not pull the panel back. */
export function isTerminalTabInHiddenPanel(worktreeId: string, terminalTabId: string): boolean {
  const hiddenId = useHiddenTerminalPanels.getState()[worktreeId]
  if (!hiddenId || isPanelShown(worktreeId, hiddenId)) {
    return false
  }
  const tab = useAppStore
    .getState()
    .unifiedTabsByWorktree[worktreeId]?.find((candidate) => candidate.entityId === terminalTabId)
  return tab?.groupId === hiddenId
}

/** Shows or hides the workspace's terminal panel; false when there is none and a terminal must be opened. */
export function toggleTerminalPanel(worktreeId: string): boolean {
  const state = useAppStore.getState()
  const panel = findTerminalPanel(worktreeId)
  const tab = state.unifiedTabsByWorktree[worktreeId]?.find(
    (candidate) => candidate.id === panel?.activeTabId
  )
  if (!panel || !tab) {
    return false
  }
  if (isPanelShown(worktreeId, panel.id)) {
    const other = state.groupsByWorktree[worktreeId]?.find((group) => group.id !== panel.id)
    if (other) {
      // Focus leaves first: a focused panel counts as shown.
      state.focusGroup(worktreeId, other.id)
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur()
      }
      setHiddenTerminalPanel(worktreeId, panel.id)
    }
    return true
  }
  setHiddenTerminalPanel(worktreeId, undefined)
  state.focusGroup(worktreeId, panel.id)
  state.activateTab(tab.id, { worktreeId })
  state.setActiveTab(tab.entityId)
  state.setActiveTabType('terminal', worktreeId)
  focusTerminalTabSurface(tab.entityId)
  return true
}

/** New-tab chords add a browser tab while browser mode is up. */
export { isBrowserModeOpen } from '@/store/browser-mode/browser-mode'
