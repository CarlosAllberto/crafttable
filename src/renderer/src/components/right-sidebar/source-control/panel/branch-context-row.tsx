import React from 'react'
import { RiLoader4Line, RiRefreshLine } from '@remixicon/react'
import type { GitBranchCompareSummary } from '../../../../../../shared/git/diff/git-diff-compare-types'
import type { GitBranchLineTotal } from '../../../../../../shared/git/status/git-status-types'
import { useTranslate } from '@/i18n/use-translate'
import { HeadIdentity } from './head-identity'
import type { WorktreeGitIdentityDisplay } from '../../../../../../shared/worktree/row-display/git-identity-display'
import { SourceControlHeaderIconButton } from './header-icon-button'
import {
  formatSourceControlRefLabel,
  resolveSourceControlDisplayedBaseRef
} from './branch-context-stats'

function resolveHeadFlowLabel(
  display: WorktreeGitIdentityDisplay | null | undefined
): string | null {
  if (display?.kind === 'branch') {
    return display.branchName
  }
  if (display?.kind === 'detached') {
    return display.sourceControlLabel
  }
  return null
}

/**
 * Two rows: HEAD with the review action, then a quiet status line (commits vs base, line totals).
 * The base ref name is not shown; Change Base Ref lives in the overflow and scope menus, and the
 * group's accessible name still says which base the counts measure.
 */
export function SourceControlBranchContextRow({
  summary,
  compareBaseRef,
  headDisplay = null,
  headControl,
  branchLineTotal: _branchLineTotal,
  reviewControl,
  operationRow = null,
  onRetry
}: {
  summary: GitBranchCompareSummary | null
  compareBaseRef: string | null
  headDisplay?: WorktreeGitIdentityDisplay | null
  headControl?: React.ReactNode
  branchLineTotal?: GitBranchLineTotal | null
  reviewControl?: React.ReactNode
  /** A paused rebase, merge, cherry-pick or revert; it replaces the HEAD row and status line. */
  operationRow?: React.ReactNode
  onRetry: () => void
}): React.JSX.Element | null {
  const t = useTranslate()
  const displayedBaseRef = resolveSourceControlDisplayedBaseRef(summary, compareBaseRef)
  const baseLabel = displayedBaseRef ? formatSourceControlRefLabel(displayedBaseRef) : null
  const headLabel = resolveHeadFlowLabel(headDisplay)
  const flowLabel =
    headLabel != null && baseLabel != null
      ? t('auto.components.right.sidebar.SourceControl.b8c2e1a904', '{{value0}} → {{value1}}', {
          value0: headLabel,
          value1: baseLabel
        })
      : undefined
  const loading = baseLabel != null && (!summary || summary.status === 'loading')
  const failed = baseLabel != null && summary != null && !loading && summary.status !== 'ready'

  const statusLine = loading ? (
    // aria-busy stays on the compare row, never on the whole header.
    <div className="flex h-5 min-w-0 items-center" aria-busy="true">
      <RiLoader4Line className="size-3 shrink-0 animate-spin" aria-hidden="true" />
      <span className="sr-only">
        {t(
          'auto.components.right.sidebar.SourceControl.compareLoadingAgainst',
          'Comparing against {{base}}',
          { base: baseLabel }
        )}
      </span>
    </div>
  ) : failed ? (
    <div className="flex min-h-5 min-w-0 items-center gap-1.5">
      <span className="min-w-0 flex-1 truncate" title={summary?.errorMessage ?? undefined}>
        {summary?.errorMessage ??
          t('auto.components.right.sidebar.SourceControl.715d229c86', 'Branch compare unavailable')}
      </span>
      <SourceControlHeaderIconButton
        icon={RiRefreshLine}
        label={t('auto.components.right.sidebar.SourceControl.286dbda4d6', 'Retry')}
        onClick={onRetry}
      />
    </div>
  ) : null

  // A paused operation owns the header: its row says what HEAD is doing, so the HEAD pill,
  // review action and compare stats wait until it ends.
  if (operationRow) {
    return (
      <div
        className="flex min-w-0 flex-col text-[11px] text-muted-foreground"
        data-testid="source-control-branch-context"
      >
        {operationRow}
      </div>
    )
  }
  const headRowShown = headDisplay != null || reviewControl != null
  if (!headRowShown && !statusLine) {
    return null
  }
  return (
    <div
      className="flex min-w-0 flex-col text-[11px] text-muted-foreground"
      role={flowLabel != null ? 'group' : undefined}
      aria-label={flowLabel}
      data-testid="source-control-branch-context"
    >
      {headRowShown ? (
        // gap-2 keeps the ellipsized branch name from reading as part of the review action.
        <div className="flex min-h-7 min-w-0 items-center gap-2">
          <span className="flex min-w-0 flex-1 items-center">
            {headDisplay ? (headControl ?? <HeadIdentity display={headDisplay} />) : null}
          </span>
          {reviewControl}
        </div>
      ) : null}
      {statusLine}
    </div>
  )
}
