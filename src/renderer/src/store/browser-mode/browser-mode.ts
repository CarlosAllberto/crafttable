// Browser mode: one app-wide browser, its tabs owned by the floating workspace so every screen shares them.

import { create } from 'zustand'
import { ORCA_BROWSER_BLANK_URL } from '../../../../shared/browser/browser-blank-page'
import { FLOATING_TERMINAL_WORKTREE_ID } from '../../../../shared/workspace/identity/floating-workspace-id'
import type { AppState } from '../types'

/** Owner of every browser tab; the floating workspace already persists and hydrates outside any project. */
export const GLOBAL_BROWSER_WORKTREE_ID = FLOATING_TERMINAL_WORKTREE_ID

type BrowserModeState = {
  /** The global owner while the browser shows, or null when it is closed. */
  openWorktreeId: string | null
  /** Sidebars that were open on entry; only those come back on exit. */
  restore: { left: boolean; right: boolean } | null
  /** A just-made group has no tabs yet, so content alone cannot name it. */
  groupIdByWorktree: Record<string, string | undefined>
}

export const useBrowserMode = create<BrowserModeState>(() => ({
  openWorktreeId: null,
  restore: null,
  groupIdByWorktree: {}
}))

type GroupState = Pick<
  AppState,
  'groupsByWorktree' | 'unifiedTabsByWorktree' | 'activeGroupIdByWorktree'
>

/** The group whose tabs are all browsers, or the one browser mode just made. */
export function findBrowserGroupId(state: GroupState, worktreeId: string): string | undefined {
  const groups = state.groupsByWorktree[worktreeId] ?? []
  const registered = useBrowserMode.getState().groupIdByWorktree[worktreeId]
  if (registered && groups.some((group) => group.id === registered)) {
    return registered
  }
  const tabs = state.unifiedTabsByWorktree[worktreeId] ?? []
  const owned = (id: string) => tabs.filter((tab) => tab.groupId === id)
  const withBrowsers = groups.find((group) => {
    const own = owned(group.id)
    return own.length > 0 && own.every((tab) => tab.contentType === 'browser')
  })
  // The registry is lost on reload, so an empty group left by an earlier run is reused.
  const active = state.activeGroupIdByWorktree[worktreeId]
  // The first group is the chat's, and an empty chat has no tabs, so it is never taken.
  return (
    withBrowsers ??
    groups.find((group, index) => index > 0 && group.id !== active && owned(group.id).length === 0)
  )?.id
}

/** Drops empty groups left behind by earlier runs, keeping the browser group and the active one. */
function closeStrayEmptyGroups(state: AppState, worktreeId: string, keepId: string | undefined) {
  const tabs = state.unifiedTabsByWorktree[worktreeId] ?? []
  for (const [index, group] of (state.groupsByWorktree[worktreeId] ?? []).entries()) {
    const empty = !tabs.some((tab) => tab.groupId === group.id)
    if (
      index > 0 &&
      empty &&
      group.id !== keepId &&
      group.id !== state.activeGroupIdByWorktree[worktreeId]
    ) {
      state.closeEmptyGroup(worktreeId, group.id)
    }
  }
}

/** Makes the browser group beside the active one when there is none yet. */
export function ensureBrowserGroup(state: AppState, worktreeId: string): string | undefined {
  if (!state.createEmptySplitGroup) {
    return undefined
  }
  const existing = findBrowserGroupId(state, worktreeId)
  if (existing) {
    closeStrayEmptyGroups(state, worktreeId, existing)
    useBrowserMode.setState((current) => ({
      groupIdByWorktree: { ...current.groupIdByWorktree, [worktreeId]: existing }
    }))
    return existing
  }
  const groups = state.groupsByWorktree[worktreeId] ?? []
  const source =
    groups.find((group) => group.id === state.activeGroupIdByWorktree[worktreeId]) ?? groups[0]
  const sourceId = source?.id ?? state.ensureWorktreeRootGroup(worktreeId)
  const groupId = state.createEmptySplitGroup(worktreeId, sourceId, 'right', { activate: false })
  if (groupId) {
    useBrowserMode.setState((current) => ({
      groupIdByWorktree: { ...current.groupIdByWorktree, [worktreeId]: groupId }
    }))
  }
  return groupId ?? undefined
}

/** Shows the browser over the workspace and tucks the sidebars away until it closes. */
export function showBrowserMode(state: AppState, worktreeId: string): void {
  // Why no early return: a main-owned layout makes the group later, but the mode must open now.
  const groupId = ensureBrowserGroup(state, worktreeId)
  const current = useBrowserMode.getState()
  if (current.openWorktreeId === null) {
    useBrowserMode.setState({
      restore: { left: state.sidebarOpen, right: state.rightSidebarOpen }
    })
    state.setSidebarOpen(false)
    state.setRightSidebarOpen(false)
  }
  useBrowserMode.setState({ openWorktreeId: worktreeId })
  if (groupId) {
    state.focusGroup(worktreeId, groupId)
  }
}

export function openBrowserMode(state: AppState): void {
  // The browser draws over the workspace view, so a page like Skills or Agents gives way to it.
  if (state.activeView !== 'terminal') {
    state.setActiveView('terminal')
  }
  showBrowserMode(state, GLOBAL_BROWSER_WORKTREE_ID)
  if ((state.browserTabsByWorktree[GLOBAL_BROWSER_WORKTREE_ID] ?? []).length === 0) {
    newBrowserTab(state, GLOBAL_BROWSER_WORKTREE_ID)
  }
}

export function closeBrowserMode(state: AppState): void {
  const { openWorktreeId, restore } = useBrowserMode.getState()
  if (openWorktreeId === null) {
    return
  }
  useBrowserMode.setState({ openWorktreeId: null, restore: null })
  if (restore?.left) {
    state.setSidebarOpen(true)
  }
  if (restore?.right) {
    state.setRightSidebarOpen(true)
  }
  const browserGroupId = findBrowserGroupId(state, openWorktreeId)
  const hasBrowserTabs = (state.browserTabsByWorktree[openWorktreeId] ?? []).length > 0
  if (browserGroupId && !hasBrowserTabs) {
    state.closeEmptyGroup(openWorktreeId, browserGroupId)
    useBrowserMode.setState((current) => ({
      groupIdByWorktree: { ...current.groupIdByWorktree, [openWorktreeId]: undefined }
    }))
  }
  closeStrayEmptyGroups(state, openWorktreeId, browserGroupId)
  const chat = (state.groupsByWorktree[openWorktreeId] ?? []).find(
    (group) => group.id !== browserGroupId
  )
  if (chat) {
    state.focusGroup(openWorktreeId, chat.id)
  }
}

export function newBrowserTab(state: AppState, worktreeId: string): void {
  state.createBrowserTab(worktreeId, ORCA_BROWSER_BLANK_URL, {
    targetGroupId: ensureBrowserGroup(state, worktreeId)
  })
}

/** Routes a new browser tab into the browser group, leaving explicit splits and link placements alone. */
/** Plain opens from any workspace land in the global browser; splits, link placements and remote pages stay put. */
export function resolveBrowserOwner(
  worktreeId: string,
  options:
    | {
        split?: unknown
        validateLinkPlacement?: unknown
        showInGroup?: boolean
        browserRuntimeEnvironmentId?: string | null
        docLocation?: unknown
      }
    | undefined
): string {
  return options?.split ||
    options?.validateLinkPlacement ||
    options?.showInGroup ||
    options?.browserRuntimeEnvironmentId ||
    options?.docLocation
    ? worktreeId
    : GLOBAL_BROWSER_WORKTREE_ID
}

export function withBrowserGroup<
  T extends {
    targetGroupId?: string
    split?: unknown
    validateLinkPlacement?: unknown
    showInGroup?: boolean
  }
>(state: AppState, worktreeId: string, options: T | undefined): T | undefined {
  if (options?.split || options?.validateLinkPlacement || options?.showInGroup) {
    return options
  }
  const targetGroupId = ensureBrowserGroup(state, worktreeId)
  if (!targetGroupId) {
    return options
  }
  showBrowserMode(state, worktreeId)
  return { ...options, targetGroupId } as T
}

export function isBrowserModeOpen(): boolean {
  return useBrowserMode.getState().openWorktreeId !== null
}
