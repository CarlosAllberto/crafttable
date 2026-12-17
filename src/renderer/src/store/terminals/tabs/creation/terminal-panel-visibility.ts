import { create } from 'zustand'

/** Hidden terminal panel per workspace; its shells keep running. */
export const useHiddenTerminalPanels = create<Record<string, string | undefined>>(() => ({}))

export function setHiddenTerminalPanel(worktreeId: string, groupId: string | undefined): void {
  useHiddenTerminalPanels.setState({ [worktreeId]: groupId })
}

/** Tab groups currently drawing a strip; their terminals need no top gap of their own. */
export const useGroupsWithStrip = create<Record<string, boolean | undefined>>(() => ({}))

/** Terminal panels drawn as floating windows; their panes sit above the window frame. */
export const useFloatingTerminalGroups = create<Record<string, boolean | undefined>>(() => ({}))
