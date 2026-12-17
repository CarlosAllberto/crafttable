// Files join the chat's tab group; diffs, previews and other non-file content open in a side pane.

import type { Tab } from '../../../../../shared/workspace-layout/tab-groups/tab-types'
import { FLOATING_TERMINAL_WORKTREE_ID } from '../../../../../shared/workspace/identity/floating-workspace-id'
import { isShellTerminalGroup } from '../../terminals/tabs/creation/terminal-dock-placement'
import type { AppState } from '../../types'
import { emptySplitGroup, insertSplitGroup } from './tabs-group-actions'
import { afterPendingTab } from '@/runtime/workspace-layout/intents/layout-owner-pending-tabs'
import { isEditorTabContentType } from '../editor/tabs/editor-tab-content-type'

type SideState = Pick<
  AppState,
  'groupsByWorktree' | 'unifiedTabsByWorktree' | 'tabsByWorktree' | 'activeGroupIdByWorktree'
>

function isChatTab(state: SideState, worktreeId: string, tab: Tab): boolean {
  if (tab.contentType === 'agent-session' || tab.contentType === 'room') {
    return true
  }
  return (
    tab.contentType === 'terminal' &&
    (state.tabsByWorktree[worktreeId] ?? []).some(
      (terminal) => terminal.id === tab.entityId && terminal.launchAgent
    )
  )
}

export function isChatGroup(state: SideState, worktreeId: string, groupId: string): boolean {
  return (state.unifiedTabsByWorktree[worktreeId] ?? []).some(
    (tab) => tab.groupId === groupId && isChatTab(state, worktreeId, tab)
  )
}

/** Where a file tab goes: the target or active group if it holds the chat, else the first chat group. */
export function findChatFileGroupId(
  state: SideState,
  worktreeId: string,
  preferredGroupId: string | undefined
): string | undefined {
  if (worktreeId === FLOATING_TERMINAL_WORKTREE_ID) {
    return undefined
  }
  const groups = state.groupsByWorktree[worktreeId] ?? []
  const chatIds = groups.filter((g) => isChatGroup(state, worktreeId, g.id)).map((g) => g.id)
  const active = state.activeGroupIdByWorktree[worktreeId]
  return [preferredGroupId, active].find((id) => id && chatIds.includes(id)) ?? chatIds[0]
}

/** A pane holding only non-chat content, never the shell terminal dock. */
export function findSideGroupId(state: SideState, worktreeId: string): string | undefined {
  if (worktreeId === FLOATING_TERMINAL_WORKTREE_ID) {
    return undefined
  }
  const tabs = state.unifiedTabsByWorktree[worktreeId] ?? []
  const isSide = (groupId: string): boolean => {
    const owned = tabs.filter((tab) => tab.groupId === groupId)
    return (
      owned.length > 0 &&
      !isShellTerminalGroup(state, worktreeId, groupId) &&
      owned.every((tab) => tab.contentType !== 'browser' && !isChatTab(state, worktreeId, tab))
    )
  }
  const groups = state.groupsByWorktree[worktreeId] ?? []
  const active = state.activeGroupIdByWorktree[worktreeId]
  if (active && groups.some((group) => group.id === active) && isSide(active)) {
    return active
  }
  return groups.find((group) => isSide(group.id))?.id
}

/** Opens a pane right of the chat when none exists yet; `state` is the fresh view including it. */
export function ensureSideGroup(
  state: AppState,
  worktreeId: string,
  resolvedGroupId: string | undefined
): { state: AppState; groupId: string | undefined } {
  if (worktreeId === FLOATING_TERMINAL_WORKTREE_ID || !state.createEmptySplitGroup) {
    return { state, groupId: resolvedGroupId }
  }
  const groups = state.groupsByWorktree[worktreeId] ?? []
  const sideId = findSideGroupId(state, worktreeId)
  if (sideId && resolvedGroupId === undefined) {
    return { state, groupId: sideId }
  }
  const resolved = groups.find((group) => group.id === resolvedGroupId)
  const needsSide =
    !resolved ||
    isChatGroup(state, worktreeId, resolved.id) ||
    isShellTerminalGroup(state, worktreeId, resolved.id)
  if (!needsSide) {
    return { state, groupId: resolvedGroupId }
  }
  if (sideId) {
    return { state, groupId: sideId }
  }
  const source =
    groups.find((group) => isChatGroup(state, worktreeId, group.id))?.id ?? resolved?.id
  if (!source) {
    return { state, groupId: resolvedGroupId }
  }
  const groupId = state.createEmptySplitGroup(worktreeId, source, 'right')
  if (!groupId) {
    return { state, groupId: resolvedGroupId }
  }
  const fresh = {
    ...state,
    ...insertSplitGroup(
      state,
      worktreeId,
      { sourceGroupId: source, splitDirection: 'right' },
      emptySplitGroup(worktreeId, groupId)
    )
  }
  return { state: fresh, groupId }
}

/** The side pane keeps one tab: whatever it held goes once the new one is drawn; unsaved and pinned tabs stay. */
export function replaceSideTabsAfter(
  state: AppState,
  worktreeId: string,
  groupId: string | undefined,
  newTabId: string | undefined
): void {
  if (!groupId || !newTabId || worktreeId === FLOATING_TERMINAL_WORKTREE_ID) {
    return
  }
  if (isChatGroup(state, worktreeId, groupId) || isShellTerminalGroup(state, worktreeId, groupId)) {
    return
  }
  const hasChat = (state.groupsByWorktree[worktreeId] ?? []).some((group) =>
    isChatGroup(state, worktreeId, group.id)
  )
  if (!hasChat) {
    return
  }
  const replaced = (state.unifiedTabsByWorktree[worktreeId] ?? []).filter(
    (tab) => tab.groupId === groupId && tab.id !== newTabId && !tab.isPinned
  )
  if (replaced.length === 0) {
    return
  }
  afterPendingTab(newTabId, (outcome) => {
    if (!outcome) {
      return
    }
    const live = state
    for (const tab of replaced) {
      if (tab.contentType === 'browser') {
        live.closeBrowserTab(tab.entityId)
      } else if (isEditorTabContentType(tab.contentType)) {
        const file = live.openFiles.find((entry) => entry.id === tab.entityId)
        if (!file?.isDirty) {
          live.closeFile(tab.entityId, { placementWorkspaceId: worktreeId })
        }
      } else {
        live.closeUnifiedTab(tab.id)
      }
    }
  })
}
