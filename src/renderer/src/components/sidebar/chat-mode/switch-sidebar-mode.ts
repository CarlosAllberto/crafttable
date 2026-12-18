import { requestNativeChatComposerFocus } from '@/components/native-chat/composer/focus/native-chat-composer-focus-intent'
import { activateAndRevealWorkspace } from '@/lib/workspace/activation/worktree-activation'
import { useAppStore } from '@/store/index'
import { isViewEntry } from '@/store/slices/ui/workspace-navigation-history'
import { isLiveWorkspaceHistoryEntry } from '@/store/slices/ui/workspace-navigation-live-entry'
import type { AppState } from '@/store/types'
import { isChatConversationWorkspace } from './chat-mode-selector'

const MODE_ORDER = ['chat', 'workspaces', 'canvas'] as const

// undefined = never left that mode in this session (fall back to nav history); null = left on its landing screen.
let lastCodeWorkspaceId: string | null | undefined
let lastChatWorkspaceId: string | null | undefined

function isLiveCodeWorkspace(
  state: AppState,
  worktreeId: string | null | undefined
): worktreeId is string {
  return (
    Boolean(worktreeId) &&
    !isChatConversationWorkspace(state, worktreeId) &&
    isLiveWorkspaceHistoryEntry(worktreeId!, state)
  )
}

function isLiveChatWorkspace(
  state: AppState,
  worktreeId: string | null | undefined
): worktreeId is string {
  return (
    Boolean(worktreeId) &&
    isChatConversationWorkspace(state, worktreeId) &&
    isLiveWorkspaceHistoryEntry(worktreeId!, state)
  )
}

function resolveLastWorkspaceId(
  state: AppState,
  remembered: string | null | undefined,
  matchesMode: (s: AppState, id: string | null | undefined) => id is string
): string | null {
  if (remembered === null) {
    return null
  }
  if (remembered !== undefined && matchesMode(state, remembered)) {
    return remembered
  }
  for (let i = state.worktreeNavHistoryIndex; i >= 0; i--) {
    const entry = state.worktreeNavHistory[i]
    if (!isViewEntry(entry) && matchesMode(state, entry)) {
      return entry
    }
  }
  return null
}

function focusWorkspaceComposer(worktreeId: string | null): void {
  if (!worktreeId) {
    return
  }
  const tab = useAppStore.getState().getActiveTab(worktreeId)
  if (tab && (tab.contentType === 'agent-session' || tab.contentType === 'terminal')) {
    requestNativeChatComposerFocus(tab.id)
  }
}

export function switchSidebarMode(body: 'chat' | 'workspaces' | 'canvas'): void {
  const state = useAppStore.getState()
  if (state.sidebarBody === 'chat') {
    lastChatWorkspaceId = isChatConversationWorkspace(state, state.activeWorktreeId)
      ? state.activeWorktreeId
      : null
  } else if (!isChatConversationWorkspace(state, state.activeWorktreeId)) {
    lastCodeWorkspaceId = state.activeWorktreeId ?? null
  }

  state.setSidebarBody(body)

  if (body === 'chat') {
    if (!isChatConversationWorkspace(state, state.activeWorktreeId)) {
      const targetId = resolveLastWorkspaceId(state, lastChatWorkspaceId, isLiveChatWorkspace)
      if (
        targetId &&
        activateAndRevealWorkspace(targetId, { clearSidebarFilters: false, revealInSidebar: false })
      ) {
        focusWorkspaceComposer(targetId)
      }
      return
    }
    focusWorkspaceComposer(state.activeWorktreeId)
    return
  }

  if (body === 'workspaces') {
    if (isChatConversationWorkspace(state, state.activeWorktreeId)) {
      const targetId = resolveLastWorkspaceId(state, lastCodeWorkspaceId, isLiveCodeWorkspace)
      if (
        !targetId ||
        !activateAndRevealWorkspace(targetId, {
          clearSidebarFilters: false,
          revealInSidebar: false
        })
      ) {
        useAppStore.getState().setActiveWorktree(null)
        return
      }
      focusWorkspaceComposer(targetId)
      return
    }
    focusWorkspaceComposer(state.activeWorktreeId)
  }
}

/** Steps through Chat, Code, Canvas without wrapping; the Activity body counts as Code. */
export function stepSidebarMode(direction: -1 | 1): void {
  const body = useAppStore.getState().sidebarBody
  const current = body === 'chat' || body === 'canvas' ? body : 'workspaces'
  const next = MODE_ORDER[MODE_ORDER.indexOf(current) + direction]
  if (next) {
    switchSidebarMode(next)
  }
}
