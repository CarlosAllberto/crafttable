import { useEffect } from 'react'
import { useAppStore } from '@/store'
import { getLineageGroupKey } from '../../../../shared/sidebar-list/sections/group-keys'
import { folderWorkspaceKey } from '../../../../shared/workspace/identity/workspace-scope'

type BotEntry = { kind: 'bot'; home: { id: string } } | { kind: 'group' }

/** Bots start folded; the marker key makes it a one-time default so a later unfold sticks. */
export function useBotsDefaultFolded(entries: readonly BotEntry[]): void {
  const persistedUIReady = useAppStore((s) => s.persistedUIReady)
  useEffect(() => {
    if (!persistedUIReady) {
      return
    }
    const { collapsedGroups, setCollapsedGroups } = useAppStore.getState()
    const next = new Set(collapsedGroups)
    for (const entry of entries) {
      if (entry.kind !== 'bot') {
        continue
      }
      const key = getLineageGroupKey(folderWorkspaceKey(entry.home.id))
      const marker = `bot-default-folded:${key}`
      if (!next.has(marker)) {
        next.add(marker)
        next.add(key)
      }
    }
    if (next.size !== collapsedGroups.size) {
      setCollapsedGroups(next)
    }
  }, [entries, persistedUIReady])
}
