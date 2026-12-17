import React, { Suspense } from 'react'
import { lazyWithRetry as lazy } from '@/app-shell/startup/lazy-with-retry'
import { DropdownMenuCheckboxItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { translate } from '@/i18n/i18n'
import { useTranslate, type Translate } from '@/i18n/use-translate'
import { useAppStore } from '@/store/index'
import { useShallow } from '@/store/shallow'
import { useAllWorktrees } from '@/store/slices/worktrees/listing/use-worktree-catalog'
import { GLOBAL_BROWSER_WORKTREE_ID } from '@/store/browser-mode/browser-mode'

const ReviewNotesSendMenuContent = lazy(() =>
  import('@/components/editor/review-note-delivery/ReviewNotesSendMenuContent').then((module) => ({
    default: module.ReviewNotesSendMenuContent
  }))
)

export type BrowserAnnotationSendMenuContentProps = {
  worktreeId: string
  groupId: string
  prompt: string
  includePageDetails: boolean
  onIncludePageDetailsChange: (include: boolean) => void
  onPromptDelivered?: () => void
  onPromptHandedOff?: (delivered: Promise<unknown>) => void
  /** Checked again right before dispatch, so a prompt built before an edit is never sent. */
  canSendPrompt?: () => boolean
}

export function browserAnnotationCopyTooltip(
  includePageDetails: boolean,
  t: Translate = translate
): string {
  return includePageDetails
    ? t(
        'auto.components.browser.pane.annotate.browser.page.annotation.tray.copyFeedbackWithPageDetails',
        'Copy feedback with page details'
      )
    : t(
        'auto.components.browser.pane.annotate.browser.page.annotation.tray.copyFeedback',
        'Copy feedback'
      )
}

export function BrowserAnnotationSendMenuContent({
  worktreeId,
  groupId,
  prompt,
  includePageDetails,
  onIncludePageDetailsChange,
  onPromptDelivered,
  onPromptHandedOff,
  canSendPrompt
}: BrowserAnnotationSendMenuContentProps): React.JSX.Element {
  const t = useTranslate()
  const sections = useOtherWorkspaceSections(worktreeId === GLOBAL_BROWSER_WORKTREE_ID)
  const sendProps = {
    prompt,
    // Keep annotation delivery and telemetry stable when shared menu defaults change.
    promptDelivery: 'submit-after-ready',
    launchSource: 'notes_send',
    canSendPrompt,
    onPromptDelivered,
    onPromptHandedOff
  } as const
  return (
    <>
      <Suspense fallback={null}>
        <ReviewNotesSendMenuContent
          worktreeId={worktreeId}
          groupId={groupId}
          otherTargets={sections.map((section) => (
            <ReviewNotesSendMenuContent
              key={section.worktreeId}
              {...sendProps}
              worktreeId={section.worktreeId}
              groupId={section.groupId}
              section={section.label}
            />
          ))}
          {...sendProps}
        />
      </Suspense>
      <DropdownMenuSeparator />
      <DropdownMenuCheckboxItem
        checked={includePageDetails}
        onCheckedChange={onIncludePageDetailsChange}
        onSelect={(event) => event.preventDefault()}
      >
        {t(
          'auto.components.browser.pane.annotate.browser.page.annotation.tray.includePageDetails',
          'Include page details'
        )}
      </DropdownMenuCheckboxItem>
    </>
  )
}

/** The global browser belongs to no workspace, so it lists every open workspace's agents under its project. */
function useOtherWorkspaceSections(
  enabled: boolean
): { worktreeId: string; groupId: string; label: string }[] {
  const worktrees = useAllWorktrees()
  const repos = useAppStore((state) => state.repos)
  const open = useAppStore(
    useShallow((state) =>
      enabled
        ? Object.keys(state.unifiedTabsByWorktree).filter(
            (id) => (state.unifiedTabsByWorktree[id]?.length ?? 0) > 0
          )
        : []
    )
  )
  const activeGroups = useAppStore((state) => state.activeGroupIdByWorktree)
  const listed = worktrees.filter((worktree) => open.includes(worktree.id))
  return listed.map((worktree) => {
    const repoName = repos.find((repo) => repo.id === worktree.repoId)?.displayName ?? ''
    const shared = listed.filter((other) => other.repoId === worktree.repoId).length > 1
    return {
      worktreeId: worktree.id,
      groupId: activeGroups[worktree.id] ?? worktree.id,
      label: shared ? `${repoName} · ${worktree.displayName}` : repoName
    }
  })
}
