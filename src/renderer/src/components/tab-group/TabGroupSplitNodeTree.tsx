import { useEffect, useRef, useState } from 'react'
import { useAppStore } from '@/store'
import { findBrowserGroupId } from '@/store/browser-mode/browser-mode'
import { collectTabGroupLayoutGroupIds } from '../../../../shared/workspace-layout/tab-groups/tab-group-moves'
import { isShellTerminalGroup } from '@/store/terminals/tabs/creation/terminal-dock-placement'
import { FloatingTerminalDock } from './FloatingTerminalDock'
import { FLOATING_TERMINAL_WORKTREE_ID } from '../../../../shared/workspace/identity/floating-workspace-id'
import type { TabGroupLayoutNode } from '../../../../shared/workspace-layout/tab-groups/tab-types'
import TabGroupPanel from './TabGroupPanel'
import { useHideTerminalOnStartup } from '@/store/terminals/tabs/creation/hide-terminal-on-startup'
import {
  setHiddenTerminalPanel,
  useHiddenTerminalPanels
} from '@/store/terminals/tabs/creation/terminal-panel-visibility'
import {
  ALL_OUTER_EDGES,
  resolveTabGroupEdgesById,
  type TabGroupEdgeTouch
} from './panel/tab-group-frame'
import type { HoveredTabInsertion } from './drag/tab-insertion'
import { setGroupRatioThroughLayoutOwner } from '../../runtime/workspace-layout/commands/tab-group-layout-owner-commands'
import '../browser-pane/host-guest/drag/webview-drag-passthrough'
import { isPersonWorkspaceKey } from '../../../../shared/workspace/identity/person-workspace-key'
import { ResizeHandle } from '../pane-resize/PaneSplitResizeHandle'
import { MIN_SPLIT_RATIO } from '../pane-resize/pane-split-drag-ratio'
import { appStoreActions } from '@/store/actions'

function containsGroup(node: TabGroupLayoutNode, groupId: string): boolean {
  return node.type === 'leaf'
    ? node.groupId === groupId
    : containsGroup(node.first, groupId) || containsGroup(node.second, groupId)
}

// A tab floor, both scroll buttons, + and pane actions.
const STRIP_FLOOR_WIDTH = 160

function SplitNode({
  node,
  nodePath,
  worktreeId,
  focusedGroupId,
  isWorktreeActive,
  hasSplitGroups,
  edgesByGroupId,
  reservedTopRightWidth,
  touchesTopRight,
  markdownAnnotationsEnabled,
  isTabDragActive,
  hoveredTabInsertion,
  maximizedGroupId,
  dockGroupIds,
  browserGroupIds,
  hiddenGroupId,
  onToggleMaximize
}: {
  node: TabGroupLayoutNode
  /** A pane filling the whole tree; its siblings stay mounted at zero size. */
  maximizedGroupId: string | null
  /** Terminal panes: a maximized file or chat leaves them at the bottom instead of hiding them. */
  dockGroupIds: ReadonlySet<string>
  /** The browser pane is drawn by browser mode, not in this layout. */
  browserGroupIds: ReadonlySet<string>
  hiddenGroupId: string | null
  onToggleMaximize: (groupId: string) => void
  nodePath: string
  worktreeId: string
  focusedGroupId?: string
  isWorktreeActive: boolean
  hasSplitGroups: boolean
  edgesByGroupId: ReadonlyMap<string, TabGroupEdgeTouch>
  reservedTopRightWidth: number | undefined
  touchesTopRight: boolean
  markdownAnnotationsEnabled: boolean
  isTabDragActive: boolean
  hoveredTabInsertion: HoveredTabInsertion | null
}): React.JSX.Element | null {
  const recordFeatureInteraction = appStoreActions.recordFeatureInteraction

  if (node.type === 'leaf') {
    if (browserGroupIds.has(node.groupId)) {
      return null
    }
    const edges = edgesByGroupId.get(node.groupId) ?? ALL_OUTER_EDGES
    // A host drawing its own window chrome sits away from the app's sidebars; a teammate's workspace reserves in its viewing row.
    const reserveAppChrome =
      reservedTopRightWidth === undefined && !isPersonWorkspaceKey(worktreeId)
    return (
      <TabGroupPanel
        groupId={node.groupId}
        isMaximized={node.groupId === maximizedGroupId}
        onToggleMaximize={onToggleMaximize}
        worktreeId={worktreeId}
        isVisible={isWorktreeActive}
        // Retain hidden PTYs/layouts, but grant global terminal shortcuts only to the visible focused group.
        isFocused={isWorktreeActive && node.groupId === focusedGroupId}
        hasSplitGroups={hasSplitGroups}
        isTopEdge={edges.top}
        isShellTopStrip={edges.top && reserveAppChrome}
        outerEdges={edges}
        markdownAnnotationsEnabled={markdownAnnotationsEnabled}
        reservedRightWidth={edges.top && edges.right ? reservedTopRightWidth : undefined}
        reserveClosedExplorerToggleSpace={edges.top && edges.right && reserveAppChrome}
        reserveCollapsedSidebarHeaderSpace={edges.top && edges.left && reserveAppChrome}
        isTabDragActive={isTabDragActive}
        hoveredTabInsertion={
          hoveredTabInsertion?.groupId === node.groupId ? hoveredTabInsertion : null
        }
      />
    )
  }

  const isHorizontal = node.direction === 'horizontal'
  const ratio = node.ratio ?? 0.5
  // The top-right strip keeps room for its tabs and actions beside the host's chrome; nested splits keep their sibling.
  const secondPaneMinWidth =
    isHorizontal && touchesTopRight && reservedTopRightWidth !== undefined
      ? reservedTopRightWidth + STRIP_FLOOR_WIDTH
      : undefined

  const maximizeFirst = maximizedGroupId !== null && containsGroup(node.first, maximizedGroupId)
  const maximizeSecond = maximizedGroupId !== null && containsGroup(node.second, maximizedGroupId)
  const isHiddenLeaf = (child: TabGroupLayoutNode): boolean =>
    child.type === 'leaf' && (child.groupId === hiddenGroupId || browserGroupIds.has(child.groupId))
  const keepsDock =
    maximizedGroupId !== null && !dockGroupIds.has(maximizedGroupId) && !isHorizontal
  const isDockLeaf = (child: TabGroupLayoutNode): boolean =>
    keepsDock && child.type === 'leaf' && dockGroupIds.has(child.groupId)
  const collapseFirst = (maximizeSecond && !isDockLeaf(node.first)) || isHiddenLeaf(node.first)
  const collapseSecond = (maximizeFirst && !isDockLeaf(node.second)) || isHiddenLeaf(node.second)
  const paneFlex = (share: number, isAlone: boolean, isCollapsed: boolean): string =>
    isCollapsed ? '0 0 0px' : `${isAlone ? 1 : share} 1 0%`

  return (
    <div
      className="flex flex-1 min-w-0 min-h-0 overflow-hidden"
      style={{ flexDirection: isHorizontal ? 'row' : 'column' }}
    >
      <div
        className="flex min-w-0 min-h-0 overflow-hidden"
        style={{ flex: paneFlex(ratio, collapseSecond, collapseFirst) }}
      >
        <SplitNode
          node={node.first}
          maximizedGroupId={maximizedGroupId}
          dockGroupIds={dockGroupIds}
          browserGroupIds={browserGroupIds}
          hiddenGroupId={hiddenGroupId}
          onToggleMaximize={onToggleMaximize}
          nodePath={nodePath.length > 0 ? `${nodePath}.first` : 'first'}
          worktreeId={worktreeId}
          focusedGroupId={focusedGroupId}
          isWorktreeActive={isWorktreeActive}
          hasSplitGroups={hasSplitGroups}
          edgesByGroupId={edgesByGroupId}
          reservedTopRightWidth={reservedTopRightWidth}
          touchesTopRight={touchesTopRight && !isHorizontal}
          markdownAnnotationsEnabled={markdownAnnotationsEnabled}
          isTabDragActive={isTabDragActive}
          hoveredTabInsertion={hoveredTabInsertion}
        />
      </div>
      {collapseFirst || collapseSecond ? null : (
        <ResizeHandle
          direction={node.direction}
          ratio={ratio}
          // Groups resize from a 1px seam whose grab area reaches past the line.
          gutter
          // Hidden strips unmount; re-arm tab-row measurement when the workspace reveals.
          avoidTabRows={isHorizontal && isWorktreeActive}
          secondPaneMinWidth={secondPaneMinWidth}
          layoutKey={node.second}
          onResizeStart={() => recordFeatureInteraction('terminal-panes')}
          onRatioChange={(nextRatio) =>
            setGroupRatioThroughLayoutOwner(worktreeId, nodePath, nextRatio)
          }
        />
      )}
      <div
        className="flex min-w-0 min-h-0 overflow-hidden"
        style={{
          flex: paneFlex(1 - ratio, collapseFirst, collapseSecond),
          minWidth:
            secondPaneMinWidth === undefined || collapseFirst || collapseSecond
              ? undefined
              : `min(${secondPaneMinWidth}px, ${(1 - MIN_SPLIT_RATIO) * 100}%)`
        }}
      >
        <SplitNode
          node={node.second}
          maximizedGroupId={maximizedGroupId}
          dockGroupIds={dockGroupIds}
          browserGroupIds={browserGroupIds}
          hiddenGroupId={hiddenGroupId}
          onToggleMaximize={onToggleMaximize}
          nodePath={nodePath.length > 0 ? `${nodePath}.second` : 'second'}
          worktreeId={worktreeId}
          focusedGroupId={focusedGroupId}
          isWorktreeActive={isWorktreeActive}
          hasSplitGroups={hasSplitGroups}
          edgesByGroupId={edgesByGroupId}
          reservedTopRightWidth={reservedTopRightWidth}
          touchesTopRight={touchesTopRight && isHorizontal}
          markdownAnnotationsEnabled={markdownAnnotationsEnabled}
          isTabDragActive={isTabDragActive}
          hoveredTabInsertion={hoveredTabInsertion}
        />
      </div>
    </div>
  )
}

/** Host this chrome-free tree in a sized flex container or panes collapse; the host owns drag scope and outer seams. */
export function TabGroupSplitNodeTree({
  layout,
  worktreeId,
  focusedGroupId,
  isWorktreeActive,
  isTabDragActive,
  hoveredTabInsertion,
  reservedTopRightWidth,
  markdownAnnotationsEnabled = true
}: {
  layout: TabGroupLayoutNode
  worktreeId: string
  focusedGroupId?: string
  isWorktreeActive: boolean
  isTabDragActive: boolean
  hoveredTabInsertion: HoveredTabInsertion | null
  /** Px width of chrome the host draws over the top-right strip, in place of the app's sidebar and window controls. */
  reservedTopRightWidth?: number
  /** Off for scratch workspaces (the floating panel) whose markdown is not a review surface. */
  markdownAnnotationsEnabled?: boolean
}): React.JSX.Element {
  const browserGroupId = useAppStore((state) => findBrowserGroupId(state, worktreeId))
  const terminalGroupIds = useAppStore((state) =>
    worktreeId === FLOATING_TERMINAL_WORKTREE_ID
      ? ''
      : (state.groupsByWorktree[worktreeId] ?? [])
          .filter((group) => isShellTerminalGroup(state, worktreeId, group.id))
          .map((group) => group.id)
          .join(' ')
  )
  const floatingGroupId = terminalGroupIds.split(' ').find((id) => id !== '')
  // The browser is drawn by browser mode and the terminal panel by its floating window, not in this layout.
  const browserGroupIds = new Set(
    [browserGroupId, floatingGroupId].filter((id): id is string => id !== undefined)
  )
  const hasSplitGroups =
    [...collectTabGroupLayoutGroupIds(layout)].filter((id) => !browserGroupIds.has(id)).length > 1
  const shownLayout = layout
  const edgesByGroupId = resolveTabGroupEdgesById(shownLayout)
  const [maximized, setMaximized] = useState<string | null>(null)
  // Focusing another pane (opening a file or chat) restores the layout so it is never hidden.
  const dockGroupIds = new Set(terminalGroupIds.split(' '))
  const maximizedGroupId =
    hasSplitGroups &&
    maximized !== null &&
    (maximized === focusedGroupId ||
      (focusedGroupId !== undefined &&
        dockGroupIds.has(focusedGroupId) &&
        !dockGroupIds.has(maximized)))
      ? maximized
      : null
  const hidden = useHiddenTerminalPanels((state) => state[worktreeId])
  useHideTerminalOnStartup(worktreeId)
  // Hiding the terminal panel moves focus off it; the maximized file keeps its width.
  useEffect(() => {
    if (hidden && maximized !== null && maximized !== hidden) {
      useAppStore.getState().focusGroup(worktreeId, maximized)
    }
  }, [hidden, maximized, worktreeId])
  const hadDockRef = useRef(false)
  // Closing the terminal hands focus to another pane; the maximized file keeps it instead of shrinking.
  useEffect(() => {
    const hasDock = terminalGroupIds !== ''
    if (hadDockRef.current && !hasDock && maximized !== null) {
      useAppStore.getState().focusGroup(worktreeId, maximized)
    }
    hadDockRef.current = hasDock
  }, [terminalGroupIds, maximized, worktreeId])
  // Anything that focuses the panel (a new terminal) shows it again.
  useEffect(() => {
    if (hidden && hidden === focusedGroupId) {
      setHiddenTerminalPanel(worktreeId, undefined)
    }
  }, [hidden, focusedGroupId, worktreeId])
  return (
    <div className="relative flex min-h-0 min-w-0 flex-1">
      <SplitNode
        browserGroupIds={browserGroupIds}
        hiddenGroupId={hidden && hidden !== focusedGroupId ? hidden : null}
        node={shownLayout}
        maximizedGroupId={maximizedGroupId ?? null}
        dockGroupIds={dockGroupIds}
        onToggleMaximize={(groupId) =>
          setMaximized((current) => (current === groupId ? null : groupId))
        }
        nodePath=""
        worktreeId={worktreeId}
        focusedGroupId={focusedGroupId}
        isWorktreeActive={isWorktreeActive}
        hasSplitGroups={hasSplitGroups}
        edgesByGroupId={edgesByGroupId}
        reservedTopRightWidth={reservedTopRightWidth}
        touchesTopRight
        markdownAnnotationsEnabled={markdownAnnotationsEnabled}
        isTabDragActive={isTabDragActive}
        hoveredTabInsertion={hoveredTabInsertion}
      />
      {floatingGroupId ? (
        <FloatingTerminalDock
          groupId={floatingGroupId}
          worktreeId={worktreeId}
          hidden={hidden === floatingGroupId && focusedGroupId !== floatingGroupId}
          isWorktreeActive={isWorktreeActive}
          isFocused={isWorktreeActive && focusedGroupId === floatingGroupId}
          isTabDragActive={isTabDragActive}
          hoveredTabInsertion={
            hoveredTabInsertion?.groupId === floatingGroupId ? hoveredTabInsertion : null
          }
        />
      ) : null}
    </div>
  )
}
