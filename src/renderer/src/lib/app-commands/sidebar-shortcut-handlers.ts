import {
  isBotWindow,
  isProjectWindow,
  isSingleWorkspaceWindow
} from '@/lib/workspace/ownership/window-ownership-client'
import { showWorkspaceListThen } from '../../components/app-rail/app-rail-navigation'
import { switchSidebarMode } from '../../components/sidebar/chat-mode/switch-sidebar-mode'
import { useAppStore } from '../../store/index'
import type { KeybindingActionId } from '../../../../shared/keybindings/types'

type Claim = (actionId: KeybindingActionId, run: () => void) => boolean
type Handler = [KeybindingActionId, () => boolean]

const isScopedWindow = (): boolean =>
  isProjectWindow() || isBotWindow() || isSingleWorkspaceWindow()

export function sidebarShortcutHandlers(claim: Claim, toggleSidebar: () => void): Handler[] {
  const mode = (id: KeybindingActionId, body: 'chat' | 'workspaces'): Handler => [
    id,
    () => (isScopedWindow() ? false : claim(id, () => switchSidebarMode(body)))
  ]
  return [
    [
      'sidebar.left.toggle',
      () =>
        claim('sidebar.left.toggle', () => {
          if (!showWorkspaceListThen(useAppStore)) {
            toggleSidebar()
          }
        })
    ],
    mode('sidebar.mode.chat', 'chat'),
    mode('sidebar.mode.code', 'workspaces')
  ]
}
