import { RiTerminalBoxLine } from '@remixicon/react'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/i18n/use-translate'
import { useAppStore } from '@/store'
import { isShellTerminalGroup } from '@/store/terminals/tabs/creation/terminal-dock-placement'
import { toggleTerminalPanel } from '@/store/terminals/tabs/creation/focus-terminal-panel'
import { openNewTerminalTabInWorkspace } from '@/store/terminals/tabs/creation/terminal-active-workspace-creation'

/** Shows or hides the project's floating terminal window, like Cmd+J; opens a terminal when it has none. */
export function TerminalPanelButton({ worktreeId }: { worktreeId: string }): React.JSX.Element {
  const t = useTranslate()
  const label = t('components.tabGroup.PlayActions.terminal', 'Terminal')
  const count = useAppStore((state) => {
    const panel = state.groupsByWorktree[worktreeId]?.find((group) =>
      isShellTerminalGroup(state, worktreeId, group.id)
    )
    return panel
      ? (state.unifiedTabsByWorktree[worktreeId] ?? []).filter((tab) => tab.groupId === panel.id)
          .length
      : 0
  })
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      className="relative"
      aria-label={label}
      title={label}
      onClick={() => {
        if (!toggleTerminalPanel(worktreeId)) {
          const state = useAppStore.getState()
          void openNewTerminalTabInWorkspace(
            useAppStore.getState,
            worktreeId,
            state.activeGroupIdByWorktree[worktreeId]
          )
        }
      }}
    >
      <RiTerminalBoxLine className="size-3.5" />
      {count > 0 ? (
        <span className="absolute right-0 top-0 flex min-w-3.5 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-medium leading-3.5 text-primary-foreground">
          {count}
        </span>
      ) : null}
    </Button>
  )
}
