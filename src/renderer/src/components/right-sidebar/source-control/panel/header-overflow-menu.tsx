import React from 'react'
import {
  RiGitCommitLine,
  RiLinkUnlink,
  RiMessageLine,
  RiMoreLine,
  RiRefreshLine,
  RiSettings4Line
} from '@remixicon/react'
import type { Worktree } from '../../../../../../shared/worktree/types'
import type { SourceControlViewMode } from '../../../../../../shared/ui-chrome/ui-chrome-types'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { useTranslate } from '@/i18n/use-translate'
import { useAppStore } from '@/store'
import { unnestWorktrees } from '../../../sidebar/workspace-actions/parenting/worktree-unnest'
import { useSourceControlScopeOwner } from './worktree-scope'

export type SourceControlPanelActions = {
  sourceControlViewMode: SourceControlViewMode
  viewModeToggleDisabled: boolean
  onToggleViewMode: () => void
  onChangeBaseRef: () => void
  onRefreshBranchCompare: () => void
  branchCompareRefreshDisabled: boolean
  diffCommentCount: number
  onExpandNotes: () => void
  /** Absent where the context has no Git history (folders). */
  onOpenGitGraph?: () => void
  gitGraphDisabled: boolean
}

export function SourceControlHeaderOverflowMenu({
  panelActions,
  worktree,
  triggerClassName
}: {
  panelActions?: SourceControlPanelActions
  worktree?: Worktree
  triggerClassName?: string
}): React.JSX.Element {
  const t = useTranslate()
  const scopeOwner = useSourceControlScopeOwner()
  const ownerWorktree = worktree ?? scopeOwner?.worktree

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className={triggerClassName ?? (ownerWorktree ? 'size-6' : 'size-7')}
              aria-label={t(
                'auto.components.right.sidebar.SourceControl.f71c4a8d90',
                'More source control actions'
              )}
            >
              <RiMoreLine className="size-3.5 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent side="bottom" sideOffset={6}>
          {t(
            'auto.components.right.sidebar.SourceControl.f71c4a8d90',
            'More source control actions'
          )}
        </TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" className="min-w-[180px]">
        {panelActions ? (
          <>
            {panelActions.onOpenGitGraph ? (
              <DropdownMenuItem
                disabled={panelActions.gitGraphDisabled}
                onSelect={panelActions.onOpenGitGraph}
              >
                <RiGitCommitLine className="size-3.5" />
                {t('auto.components.right.sidebar.SourceControl.gitGraphButton', 'Graph')}
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuItem onSelect={panelActions.onChangeBaseRef}>
              <RiSettings4Line className="size-3.5" />
              {t('auto.components.right.sidebar.SourceControl.476b77745b', 'Change Base Ref')}…
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={panelActions.branchCompareRefreshDisabled}
              onSelect={panelActions.onRefreshBranchCompare}
            >
              <RiRefreshLine className="size-3.5" />
              {t(
                'auto.components.right.sidebar.SourceControl.ed34038d0d',
                'Refresh branch compare'
              )}
            </DropdownMenuItem>
            {panelActions.diffCommentCount > 0 ? (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={panelActions.onExpandNotes}>
                  <RiMessageLine className="size-3.5" />
                  {t('auto.components.right.sidebar.SourceControl.cc474e0b8c', 'Notes')}
                  <span className="ml-auto text-[11px] tabular-nums text-muted-foreground">
                    {panelActions.diffCommentCount}
                  </span>
                </DropdownMenuItem>
              </>
            ) : null}
          </>
        ) : null}
        {ownerWorktree ? (
          <>
            {panelActions ? <DropdownMenuSeparator /> : null}
            {/* Same unlink as the sidebar's Parent & Children menu; the worktree itself stays. */}
            <DropdownMenuItem
              onSelect={() =>
                void unnestWorktrees([ownerWorktree], useAppStore.getState().updateWorktreeLineage)
              }
            >
              <RiLinkUnlink className="size-3.5" />
              {t('auto.components.sidebar.WorktreeContextMenu.579b1a8e61', 'Remove from Parent')}
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
