import React, { Suspense, useState } from 'react'
import { lazyWithRetry as lazy } from '@/app-shell/startup/lazy-with-retry'
import { DropdownMenuCheckboxItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { translate } from '@/i18n/i18n'
import { useTranslate, type Translate } from '@/i18n/use-translate'
import { useAppStore } from '@/store/index'
import { useShallow } from '@/store/shallow'
import { useAllWorktrees } from '@/store/slices/worktrees/listing/use-worktree-catalog'
import { GLOBAL_BROWSER_WORKTREE_ID } from '@/store/browser-mode/browser-mode'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/class-names'
import { isChatsGroup } from '../../../../../../shared/project/groups/chats-group'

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
  const [tab, setTab] = useState<'chat' | 'code'>(() =>
    useAppStore.getState().sidebarBody === 'chat' ? 'chat' : 'code'
  )
  const allSections = useOtherWorkspaceSections(worktreeId === GLOBAL_BROWSER_WORKTREE_ID)
  const ownIsChat = useIsChatWorktree(worktreeId)
  const sections = allSections
    .filter((section) => section.chat === (tab === 'chat'))
    .sort((a, b) => (tab === 'chat' ? b.lastActivityAt - a.lastActivityAt : 0))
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
      <div role="tablist" className="mx-1 mb-1 flex gap-1">
        {(['chat', 'code'] as const).map((value) => (
          <Button
            key={value}
            type="button"
            variant="ghost-muted"
            size="xs"
            role="tab"
            aria-selected={tab === value}
            className={cn('flex-1', tab === value && 'bg-foreground/10 text-foreground')}
            onClick={() => setTab(value)}
          >
            {value === 'chat' ? t('sidebar.mode.chat', 'Chat') : t('sidebar.mode.code', 'Code')}
          </Button>
        ))}
      </div>
      <Suspense fallback={null}>
        <ReviewNotesSendMenuContent
          worktreeId={worktreeId}
          groupId={groupId}
          hideOwnTargets={ownIsChat !== (tab === 'chat')}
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
): { worktreeId: string; groupId: string; label: string; chat: boolean; lastActivityAt: number }[] {
  const worktrees = useAllWorktrees()
  const folderWorkspaces = useAppStore((state) => state.folderWorkspaces)
  const projectGroups = useAppStore((state) => state.projectGroups)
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
    const chat = isChatWorktreeId(worktree.id, folderWorkspaces, projectGroups)
    return {
      worktreeId: worktree.id,
      groupId: activeGroups[worktree.id] ?? worktree.id,
      label: chat
        ? worktree.displayName
        : shared
          ? `${repoName} · ${worktree.displayName}`
          : repoName,
      chat,
      lastActivityAt: worktree.lastActivityAt
    }
  })
}

type FolderWorkspaces = ReturnType<typeof useAppStore.getState>['folderWorkspaces']
type ProjectGroups = ReturnType<typeof useAppStore.getState>['projectGroups']

/** Chat-mode conversations live in folder workspaces of the reserved chats group. */
function isChatWorktreeId(
  worktreeId: string,
  folderWorkspaces: FolderWorkspaces,
  projectGroups: ProjectGroups
): boolean {
  const id = worktreeId.startsWith('folder:') ? worktreeId.slice(7) : null
  const workspace = id ? folderWorkspaces.find((entry) => entry.id === id) : undefined
  return workspace
    ? projectGroups.some((group) => group.id === workspace.projectGroupId && isChatsGroup(group))
    : false
}

function useIsChatWorktree(worktreeId: string): boolean {
  const folderWorkspaces = useAppStore((state) => state.folderWorkspaces)
  const projectGroups = useAppStore((state) => state.projectGroups)
  return isChatWorktreeId(worktreeId, folderWorkspaces, projectGroups)
}
