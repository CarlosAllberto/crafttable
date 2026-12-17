import { useEffect, useRef } from 'react'
import { useAppStore } from '@/store'
import { addAppKeyListener, removeAppKeyListener } from '@/lib/keyboard/app-keyboard-router'
import { keybindingMatchesAction } from '../../../../shared/keybindings/matching'
import {
  closeBrowserMode,
  findBrowserGroupId,
  GLOBAL_BROWSER_WORKTREE_ID,
  newBrowserTab,
  openBrowserMode,
  useBrowserMode
} from '@/store/browser-mode/browser-mode'
import { cn } from '@/lib/class-names'
import TabGroupPanel from './TabGroupPanel'
import { WorkspaceTabDragLayer } from './WorkspaceTabDragLayer'
import { ALL_OUTER_EDGES } from './panel/tab-group-frame'
import { RetainedBrowserPaneOverlayLayer } from '../browser-pane/assemble-chrome/BrowserPaneOverlayLayer'

const worktreeId = GLOBAL_BROWSER_WORKTREE_ID

/** The app-wide browser, drawn over whatever the page column shows, including the start screen. */
export function BrowserModeOverlay({ visible }: { visible: boolean }): React.JSX.Element | null {
  const groupId = useAppStore((state) => findBrowserGroupId(state, worktreeId))
  const modeOpen = useBrowserMode((state) => state.openWorktreeId === worktreeId)
  const tabCount = useAppStore((state) => (state.browserTabsByWorktree[worktreeId] ?? []).length)
  const focusedGroupId = useAppStore((state) => state.activeGroupIdByWorktree[worktreeId])
  const open = modeOpen && visible
  // Closing the last browser tab leaves the mode; one opened before its first tab exists stays.
  const previousTabCount = useRef(tabCount)
  useEffect(() => {
    if (modeOpen && tabCount === 0 && previousTabCount.current > 0) {
      closeBrowserMode(useAppStore.getState())
    }
    previousTabCount.current = tabCount
  }, [modeOpen, tabCount])

  // While the browser shows, New tab opens a browser tab and the browser chord hides it again.
  useEffect(() => {
    if (!open) {
      return
    }
    const platform = navigator.userAgent.includes('Mac') ? 'darwin' : 'linux'
    const onKeyDown = (event: KeyboardEvent): void => {
      const state = useAppStore.getState()
      const matches = (actionId: 'tab.newBrowser' | 'tab.newTerminal'): boolean =>
        keybindingMatchesAction(actionId, event, platform, state.keybindings, { context: 'app' })
      const hide = matches('tab.newBrowser')
      if (!hide && !matches('tab.newTerminal')) {
        return
      }
      event.preventDefault()
      event.stopImmediatePropagation()
      if (event.repeat) {
        return
      }
      if (hide) {
        closeBrowserMode(state)
      } else {
        newBrowserTab(state, worktreeId)
      }
    }
    addAppKeyListener('keydown', onKeyDown, { first: true })
    return () => removeAppKeyListener('keydown', onKeyDown)
  }, [open])

  // The workbench shortcut handler is not mounted on the start screen, so own the browser chord there.
  useEffect(() => {
    const platform = navigator.userAgent.includes('Mac') ? 'darwin' : 'linux'
    const onKeyDown = (event: KeyboardEvent): void => {
      const state = useAppStore.getState()
      if (event.repeat || state.activeWorktreeId || state.activeView !== 'terminal') {
        return
      }
      if (
        keybindingMatchesAction('tab.newBrowser', event, platform, state.keybindings, {
          context: 'app'
        })
      ) {
        event.preventDefault()
        openBrowserMode(state)
      }
    }
    addAppKeyListener('keydown', onKeyDown)
    return () => removeAppKeyListener('keydown', onKeyDown)
  }, [])

  if (!groupId) {
    return null
  }
  return (
    <WorkspaceTabDragLayer worktreeId={worktreeId} enabled={open}>
      {({ isTabDragActive, hoveredTabInsertion, setDragRootNode }) => (
        <div
          ref={setDragRootNode}
          // Marks the surface as the floating workspace's so tab shortcuts act on the browser tabs.
          data-floating-terminal-panel={open ? '' : undefined}
          inert={!open}
          className={cn(
            'absolute inset-0 z-[40] flex min-h-0 min-w-0 bg-background',
            !open && 'hidden'
          )}
        >
          <TabGroupPanel
            groupId={groupId}
            isMaximized={false}
            onToggleMaximize={() => undefined}
            worktreeId={worktreeId}
            isVisible={open}
            isFocused={open && groupId === focusedGroupId}
            hasSplitGroups={false}
            isTopEdge
            isShellTopStrip
            outerEdges={ALL_OUTER_EDGES}
            markdownAnnotationsEnabled={false}
            reserveClosedExplorerToggleSpace
            reserveCollapsedSidebarHeaderSpace
            isTabDragActive={isTabDragActive}
            hoveredTabInsertion={
              hoveredTabInsertion?.groupId === groupId ? hoveredTabInsertion : null
            }
          />
          {tabCount > 0 ? (
            <RetainedBrowserPaneOverlayLayer
              worktreeId={worktreeId}
              isWorktreeActive={open}
              mountEligible
              scope="browser-mode"
            />
          ) : null}
        </div>
      )}
    </WorkspaceTabDragLayer>
  )
}
