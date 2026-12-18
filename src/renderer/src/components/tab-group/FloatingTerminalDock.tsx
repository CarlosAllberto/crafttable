import { useEffect, useRef } from 'react'
import { RiFullscreenExitLine, RiFullscreenLine, RiSubtractLine } from '@remixicon/react'
import { create } from 'zustand'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/class-names'
import { useTranslate } from '@/i18n/use-translate'
import { useFloatingTerminalGroups } from '@/store/terminals/tabs/creation/terminal-panel-visibility'
import { toggleTerminalPanel } from '@/store/terminals/tabs/creation/focus-terminal-panel'
import TabGroupPanel from './TabGroupPanel'
import { ALL_OUTER_EDGES } from './panel/tab-group-frame'
import type { HoveredTabInsertion } from './drag/tab-insertion'

type DockGeometry = { left: number; top: number; width: number; height: number }

/** The window's position while it is open; each opening resets it. */
const useDockGeometry = create<{ rect: DockGeometry | null; maximized: boolean }>(() => ({
  rect: null,
  maximized: false
}))

const MIN_WIDTH = 420
const MIN_HEIGHT = 220
const DEFAULT_HEIGHT = 500
const ASPECT_RATIO = 1.2
// The grab area plus two icon-xs window controls.
const CONTROLS_WIDTH = 96
const controlClassName =
  'border-border bg-secondary text-secondary-foreground shadow-xs hover:bg-accent hover:text-accent-foreground'

function isStripBlank(target: EventTarget): boolean {
  return (
    target instanceof Element &&
    target.closest('[data-tab-group-strip-id]') !== null &&
    target.closest('[data-tab-id], button, a, input, [role="menuitem"]') === null
  )
}

function clampToParent(rect: DockGeometry, parent: HTMLElement): DockGeometry {
  const width = Math.min(Math.max(rect.width, MIN_WIDTH), parent.clientWidth)
  const height = Math.min(Math.max(rect.height, MIN_HEIGHT), parent.clientHeight)
  return {
    width,
    height,
    left: Math.min(Math.max(rect.left, 0), parent.clientWidth - width),
    top: Math.min(Math.max(rect.top, 0), parent.clientHeight - height)
  }
}

/** A project's terminal panel, drawn as a floating window over its workspace instead of a split. */
export function FloatingTerminalDock({
  groupId,
  worktreeId,
  hidden,
  isWorktreeActive,
  isFocused,
  isTabDragActive,
  hoveredTabInsertion
}: {
  groupId: string
  worktreeId: string
  hidden: boolean
  isWorktreeActive: boolean
  isFocused: boolean
  isTabDragActive: boolean
  hoveredTabInsertion: HoveredTabInsertion | null
}): React.JSX.Element {
  const t = useTranslate()
  const ref = useRef<HTMLDivElement | null>(null)
  const { rect, maximized } = useDockGeometry()

  // Every opening starts at the default spot and size; a moved or resized window does not stick.
  useEffect(() => {
    if (hidden) {
      return
    }
    const parent = ref.current?.offsetParent
    if (parent instanceof HTMLElement && parent.clientWidth > 0 && parent.clientHeight > 0) {
      const maxWidth = parent.clientWidth - 32
      const maxHeight = parent.clientHeight - 56
      const height = Math.max(
        MIN_HEIGHT,
        Math.min(DEFAULT_HEIGHT, maxHeight, maxWidth / ASPECT_RATIO)
      )
      const width = Math.max(MIN_WIDTH, Math.min(maxWidth, Math.round(height * ASPECT_RATIO)))
      useDockGeometry.setState({
        rect: {
          left: Math.max(0, parent.clientWidth - width - 16),
          top: Math.max(0, parent.clientHeight - height - 16),
          width,
          height
        },
        maximized: false
      })
      return
    }
    useDockGeometry.setState({ rect: null, maximized: false })
  }, [hidden])

  // Lifts this group's terminal panes above the window (see RetainedPaneHost).
  useEffect(() => {
    useFloatingTerminalGroups.setState({ [groupId]: true })
    return () => useFloatingTerminalGroups.setState({ [groupId]: undefined })
  }, [groupId])

  const track = (
    event: React.PointerEvent,
    next: (start: DockGeometry, dx: number, dy: number) => DockGeometry
  ): void => {
    const node = ref.current
    const parent = node?.offsetParent
    if (!node || !(parent instanceof HTMLElement) || maximized || event.button !== 0) {
      return
    }
    event.preventDefault()
    event.stopPropagation()
    const start = {
      left: node.offsetLeft,
      top: node.offsetTop,
      width: node.offsetWidth,
      height: node.offsetHeight
    }
    const onMove = (move: PointerEvent): void => {
      useDockGeometry.setState({
        rect: clampToParent(
          next(start, move.clientX - event.clientX, move.clientY - event.clientY),
          parent
        )
      })
    }
    const onUp = (): void => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  // Maximized stops below the header row, where the workspace's own actions sit.
  const position: React.CSSProperties = maximized
    ? { top: 'var(--app-header-height)', right: 8, bottom: 8, left: 8 }
    : rect
      ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
      : {
          right: 16,
          bottom: 16,
          width: `min(${Math.round(DEFAULT_HEIGHT * ASPECT_RATIO)}px, calc(100% - 32px))`,
          aspectRatio: `${ASPECT_RATIO} / 1`
        }

  return (
    <div
      ref={ref}
      data-floating-terminal-dock=""
      className={cn(
        'absolute z-[11] flex min-h-0 min-w-0 rounded-lg border border-floating-border bg-card shadow-[0_4px_12px_rgba(0,0,0,0.16),0_24px_64px_rgba(0,0,0,0.32)] dark:shadow-[0_8px_20px_rgba(0,0,0,0.35),0_28px_72px_rgba(0,0,0,0.58)]',
        hidden && 'hidden'
      )}
      style={position}
      // The strip's empty space moves the window, like a title bar; tabs and buttons keep their own drag.
      onPointerDownCapture={(event) => {
        if (isStripBlank(event.target)) {
          track(event, (start, dx, dy) => ({
            ...start,
            left: start.left + dx,
            top: start.top + dy
          }))
        }
      }}
      onDoubleClickCapture={(event) => {
        if (isStripBlank(event.target)) {
          useDockGeometry.setState({ maximized: !maximized })
        }
      }}
    >
      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-lg">
        <TabGroupPanel
          groupId={groupId}
          isMaximized={false}
          onToggleMaximize={() => undefined}
          worktreeId={worktreeId}
          isVisible={isWorktreeActive && !hidden}
          isFocused={isFocused}
          hasSplitGroups={false}
          isTopEdge
          outerEdges={ALL_OUTER_EDGES}
          reservedRightWidth={CONTROLS_WIDTH}
          reserveClosedExplorerToggleSpace={false}
          reserveCollapsedSidebarHeaderSpace={false}
          isTabDragActive={isTabDragActive}
          hoveredTabInsertion={hoveredTabInsertion}
        />
        {/* Terminal panes cover the body, so the window resizes from a strip below it. */}
        {maximized ? null : (
          <div
            className="h-1.5 shrink-0 cursor-nwse-resize"
            aria-hidden
            onPointerDown={(event) =>
              track(event, (start, dx, dy) => ({
                ...start,
                width: start.width + dx,
                height: start.height + dy
              }))
            }
          />
        )}
      </div>
      <div className="absolute top-0 right-1 flex h-(--app-header-height) items-center gap-1">
        <div
          className="h-full w-10 shrink-0 cursor-grab select-none active:cursor-grabbing"
          aria-hidden
          onPointerDown={(event) =>
            track(event, (start, dx, dy) => ({
              ...start,
              left: start.left + dx,
              top: start.top + dy
            }))
          }
          onDoubleClick={() => useDockGeometry.setState({ maximized: !maximized })}
        />
        <Button
          size="icon-xs"
          variant="outline"
          className={controlClassName}
          aria-label={
            maximized
              ? t('floatingTerminal.restore', 'Restore')
              : t('floatingTerminal.maximize', 'Maximize')
          }
          onClick={() => useDockGeometry.setState({ maximized: !maximized })}
        >
          {maximized ? (
            <RiFullscreenExitLine className="size-3" />
          ) : (
            <RiFullscreenLine className="size-3" />
          )}
        </Button>
        <Button
          size="icon-xs"
          variant="outline"
          className={controlClassName}
          aria-label={t('floatingTerminal.minimize', 'Minimize')}
          // Same as Cmd+J: focus leaves the panel first, or focusing it would show it again.
          onClick={() => toggleTerminalPanel(worktreeId)}
        >
          <RiSubtractLine className="size-3" />
        </Button>
      </div>
    </div>
  )
}
