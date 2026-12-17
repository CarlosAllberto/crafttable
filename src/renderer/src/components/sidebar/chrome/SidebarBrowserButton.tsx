import { RiGlobalLine } from '@remixicon/react'
import { cn } from '@/lib/class-names'
import { useTranslate } from '@/i18n/use-translate'
import { useAppStore } from '@/store/index'
import {
  GLOBAL_BROWSER_WORKTREE_ID,
  closeBrowserMode,
  openBrowserMode,
  useBrowserMode
} from '@/store/browser-mode/browser-mode'
import { SIDEBAR_NAV_DIMMED_ICON_CLASS_NAME } from './sidebar-nav-controls'

/** The global browser belongs to no project, so it opens from the sidebar beside Skills and Agents. */
export function SidebarBrowserButton(): React.JSX.Element {
  const t = useTranslate()
  const modeOpen = useBrowserMode((state) => state.openWorktreeId !== null)
  // Over Skills or Agents the browser is open but not on screen; the click should show it, not close it.
  const open = useAppStore((state) => modeOpen && state.activeView === 'terminal')
  const count = useAppStore(
    (state) => state.browserTabsByWorktree[GLOBAL_BROWSER_WORKTREE_ID]?.length ?? 0
  )
  return (
    <button
      type="button"
      onClick={() => {
        const state = useAppStore.getState()
        if (open) {
          closeBrowserMode(state)
        } else {
          openBrowserMode(state)
        }
      }}
      aria-current={open ? 'page' : undefined}
      className={cn(
        'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] font-medium tracking-tight transition-colors',
        open
          ? 'bg-worktree-sidebar-accent text-worktree-sidebar-accent-foreground'
          : 'text-worktree-sidebar-foreground/60 hover:bg-worktree-sidebar-foreground/8'
      )}
    >
      <RiGlobalLine
        className={cn('size-4 shrink-0', !open && SIDEBAR_NAV_DIMMED_ICON_CLASS_NAME)}
      />
      <span className="flex-1">{t('components.tabGroup.PlayActions.browserNav', 'Browser')}</span>
      {count > 0 ? (
        <span className="text-[11px] tabular-nums text-worktree-sidebar-foreground/50">
          {count}
        </span>
      ) : null}
    </button>
  )
}
