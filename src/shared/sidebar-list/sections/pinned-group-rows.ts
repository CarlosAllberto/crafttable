import type { WorktreeOccurrencePlan } from '../lineage/worktree-occurrence-plan'
import type { Worktree } from '../../worktree/types'
import { getWorktreeExecutionHostId } from '../../execution-host/execution-host'
import type { ExecutionHostId } from '../../execution-host/execution-host'
import { PINNED_GROUP_KEY } from './group-keys'
import type { SidebarHeaderIcon } from '../row-types'
import { appendWorktreeRows } from './row-builders'
import type { RepoOfWorktree, Row } from '../row-types'

export function emitPinnedGroup(
  pinnedSectionWorktrees: Worktree[],
  repoOf: RepoOfWorktree,
  defaultHostId: ExecutionHostId,
  collapsedGroups: Set<string>,
  result: Row[],
  occurrencePlan: WorktreeOccurrencePlan<Worktree>,
  hostContextLabelByWorktreeIdentity?: ReadonlyMap<string, string>,
  section: { key: string; icon: SidebarHeaderIcon } = {
    key: PINNED_GROUP_KEY,
    icon: { kind: 'pinned' }
  }
): void {
  if (pinnedSectionWorktrees.length === 0) {
    return
  }
  const hostWorktreeCounts = new Map<ExecutionHostId, number>()
  const hostWorktreeIds = new Map<ExecutionHostId, string[]>()
  for (const worktree of pinnedSectionWorktrees) {
    const hostId = getWorktreeExecutionHostId(worktree, repoOf(worktree), defaultHostId)
    hostWorktreeCounts.set(hostId, (hostWorktreeCounts.get(hostId) ?? 0) + 1)
    const hostIds = hostWorktreeIds.get(hostId) ?? []
    hostIds.push(worktree.id)
    hostWorktreeIds.set(hostId, hostIds)
  }

  result.push({
    type: 'header',
    key: section.key,
    count: pinnedSectionWorktrees.length,
    icon: section.icon,
    hostWorktreeCounts,
    hostWorktreeIds,
    worktreeIds: pinnedSectionWorktrees.map((worktree) => worktree.id)
  })
  if (collapsedGroups.has(section.key)) {
    return
  }

  appendWorktreeRows(result, repoOf, occurrencePlan, {
    collapsedGroups,
    groupDepth: 0,
    sectionKey: section.key,
    hostContextLabelByWorktreeIdentity
  })
}
