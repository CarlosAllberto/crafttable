import { useMemo } from 'react'
import { useAppStore } from '@/store/index'
import type { Worktree } from '../../../../../../shared/worktree/types'
import { getWorktreeHostIdentity } from '../../../../../../shared/worktree/host-qualified-identity'
import { selectWorktreeIdsWithLiveAgent } from '../../workspace-actions/sleep/use-worktree-sleep-state'

/** Host identities of worktrees with an agent mid-task, for the pinned Active section; open tabs alone do not count. */
export function useWorkingAgentWorktreeIdentities(
  worktrees: readonly Worktree[]
): ReadonlySet<string> {
  const agentIds = useAppStore(selectWorktreeIdsWithLiveAgent)
  return useMemo(
    () =>
      new Set(worktrees.filter((w) => agentIds.has(w.id)).map((w) => getWorktreeHostIdentity(w))),
    [agentIds, worktrees]
  )
}
