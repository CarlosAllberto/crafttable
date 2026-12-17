import { useSyncExternalStore } from 'react'
import { useAppStore } from '@/store'
import type { AppState } from '@/store/types'
import { selectWorktreeAgentActivitySummary } from '@/components/sidebar/workspace-card/activity/worktree-agent-activity-summary'

const PLAY_LABEL = 'Play'
const RESUME_DEBOUNCE_MS = 1_500

const listeners = new Set<() => void>()
let paused: ReadonlyMap<string, string[]> = new Map()
const pausing = new Set<string>()
const manuallyResumed = new Set<string>()
const resumeTimers = new Map<string, ReturnType<typeof setTimeout>>()
let started = false

export function isProjectPauseSupported(): boolean {
  return !navigator.userAgent.includes('Windows')
}

function setPaused(next: Map<string, string[]>): void {
  paused = next
  listeners.forEach((listener) => listener())
}

function playPtyIds(state: AppState, worktreeId: string): string[] | null {
  const tab = state.tabsByWorktree[worktreeId]?.find(
    (entry) => entry.quickCommandLabel === PLAY_LABEL
  )
  return tab ? (state.ptyIdsByTabId[tab.id] ?? []) : null
}

function wantsPause(state: AppState, worktreeId: string): boolean {
  return (
    state.settings?.pauseProjectWhileAgentEdits === true &&
    !manuallyResumed.has(worktreeId) &&
    selectWorktreeAgentActivitySummary(state, worktreeId).hasLiveWorking
  )
}

function release(worktreeId: string): void {
  clearTimeout(resumeTimers.get(worktreeId))
  resumeTimers.delete(worktreeId)
  const ptyIds = paused.get(worktreeId)
  if (!ptyIds) {
    return
  }
  const next = new Map(paused)
  next.delete(worktreeId)
  setPaused(next)
  void window.api.pty.resumeProject(ptyIds).catch(() => {})
}

async function pause(worktreeId: string, ptyIds: string[]): Promise<void> {
  pausing.add(worktreeId)
  try {
    const done = await window.api.pty.pauseProject(ptyIds)
    if (done.length === 0) {
      return
    }
    setPaused(new Map(paused).set(worktreeId, done))
    if (!wantsPause(useAppStore.getState(), worktreeId)) {
      release(worktreeId)
    }
  } catch {
    // pause is best-effort
  } finally {
    pausing.delete(worktreeId)
  }
}

function evaluate(state: AppState): void {
  const seen = new Set<string>()
  for (const worktreeId of Object.keys(state.tabsByWorktree)) {
    const ptyIds = playPtyIds(state, worktreeId)
    if (!ptyIds) {
      continue
    }
    seen.add(worktreeId)
    if (wantsPause(state, worktreeId)) {
      clearTimeout(resumeTimers.get(worktreeId))
      resumeTimers.delete(worktreeId)
      if (!paused.has(worktreeId) && !pausing.has(worktreeId) && ptyIds.length > 0) {
        void pause(worktreeId, ptyIds)
      }
      continue
    }
    if (!selectWorktreeAgentActivitySummary(state, worktreeId).hasLiveWorking) {
      manuallyResumed.delete(worktreeId)
    }
    if (paused.has(worktreeId) && !resumeTimers.has(worktreeId)) {
      resumeTimers.set(
        worktreeId,
        setTimeout(() => {
          if (!wantsPause(useAppStore.getState(), worktreeId)) {
            release(worktreeId)
          }
        }, RESUME_DEBOUNCE_MS)
      )
    }
  }
  for (const worktreeId of paused.keys()) {
    if (!seen.has(worktreeId)) {
      release(worktreeId)
    }
  }
}

/** Idempotent; the main process also resumes after a timeout, on quit and on the next launch. */
export function startProjectPauseController(): void {
  if (started || !isProjectPauseSupported()) {
    return
  }
  started = true
  const state = useAppStore.getState()
  // A renderer reload loses `paused`, so free anything main still holds before tracking anew.
  const orphaned = Object.keys(state.tabsByWorktree).flatMap((id) => playPtyIds(state, id) ?? [])
  if (orphaned.length > 0) {
    void window.api.pty.resumeProject(orphaned).catch(() => {})
  }
  useAppStore.subscribe((next, previous) => {
    if (
      next.settings?.pauseProjectWhileAgentEdits !==
        previous.settings?.pauseProjectWhileAgentEdits ||
      next.tabsByWorktree !== previous.tabsByWorktree ||
      next.ptyIdsByTabId !== previous.ptyIdsByTabId ||
      next.agentStatusEpoch !== previous.agentStatusEpoch
    ) {
      evaluate(next)
    }
  })
  evaluate(state)
}

export function resumeProjectNow(worktreeId: string): void {
  manuallyResumed.add(worktreeId)
  release(worktreeId)
}

export function useProjectPaused(worktreeId: string): boolean {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => paused.has(worktreeId)
  )
}
