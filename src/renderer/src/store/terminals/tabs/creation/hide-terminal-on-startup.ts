import { useEffect } from 'react'
import { useAppStore } from '@/store'
import { shownTerminalPanelId, toggleTerminalPanel } from './focus-terminal-panel'

const handledWorktrees = new Set<string>()

/** A slept workspace wakes like a fresh launch, with its terminal panel tucked away. */
export function hideTerminalAgainOnWake(worktreeId: string): void {
  handledWorktrees.delete(worktreeId)
}

/** Each launch starts with the terminal panel tucked away; later terminals show normally. */
export function useHideTerminalOnStartup(worktreeId: string): void {
  // Why on open, not mount: layouts can mount before their tabs load, which would spend the hide.
  const isActive = useAppStore((state) => state.activeWorktreeId === worktreeId)
  useEffect(() => {
    if (!isActive || handledWorktrees.has(worktreeId)) {
      return
    }
    handledWorktrees.add(worktreeId)
    if (shownTerminalPanelId(worktreeId)) {
      toggleTerminalPanel(worktreeId)
    }
  }, [worktreeId, isActive])
}
