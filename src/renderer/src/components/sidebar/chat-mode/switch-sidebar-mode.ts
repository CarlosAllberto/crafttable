import { useAppStore } from '@/store/index'

const MODE_ORDER = ['chat', 'workspaces', 'canvas'] as const

export function switchSidebarMode(body: 'chat' | 'workspaces' | 'canvas'): void {
  useAppStore.getState().setSidebarBody(body)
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
