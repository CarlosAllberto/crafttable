import { useAppStore } from '@/store/index'

export function switchSidebarMode(body: 'chat' | 'workspaces'): void {
  useAppStore.getState().setSidebarBody(body)
}
