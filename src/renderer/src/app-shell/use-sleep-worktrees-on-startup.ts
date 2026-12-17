import { useEffect } from 'react'
import { useAppStore } from '../store'
import { isTabWindow } from '@/lib/workspace/ownership/window-ownership-identity'
import { sleepWorktreesReportingFailures } from '../components/sidebar/workspace-actions/sleep/sleep-worktree-flow'

let started = false

/** Every launch starts with all workspaces asleep; later hydrations leave them alone. */
export function useSleepWorktreesOnStartup(): void {
  const ready = useAppStore((s) => s.workspaceSessionReady)
  const worktreeCount = useAppStore((s) =>
    Object.values(s.worktreesByRepo).reduce((n, list) => n + (list?.length ?? 0), 0)
  )
  useEffect(() => {
    if (started || !ready || worktreeCount === 0 || isTabWindow()) {
      return
    }
    started = true
    const ids = Object.values(useAppStore.getState().worktreesByRepo).flatMap((list) =>
      (list ?? []).map((w) => w.id)
    )
    void sleepWorktreesReportingFailures(ids, { markChatsAsleep: true })
  }, [ready, worktreeCount])
}
