import React from 'react'
import { RiArrowRightSLine } from '@remixicon/react'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useAppStore } from '@/store'
import { appStoreActions } from '@/store/actions'
import { useRepoById } from '@/store/repos/use-repository-catalog'
import { useTranslate } from '@/i18n/use-translate'
import { openAppHttpLink } from '@/lib/browser/navigation/app-http-link-open'
import { isMainWindow } from '@/lib/workspace/ownership/window-ownership-client'
import { selectRightSidebarOwnerWorktreeId } from '@/lib/workspace/creation/worktree-creation-surface'
import { getProviderRuntimeContextKey } from '@/runtime/hosts/observations/provider-runtime-context'
import { getLocalPreflightContext } from '@/runtime/hosts/preflight/local-preflight-context'
import { localPreflightContextKey } from '@/runtime/hosts/preflight/local-preflight-context-key'
import {
  normalizeVisibleTaskProviders,
  resolveVisibleTaskProvider,
  restoreAvailableDefaultTaskProvider,
  type TaskProvider
} from '../../../../../shared/work-items/task-providers'
import { PER_REPO_FETCH_LIMIT } from '../../../../../shared/work-items/work-item-pagination'
import type { TaskPageData } from '@/store/slices/ui/ui-slice-contract-core'
import { loadSidebarTasks, type SidebarTask } from './load-sidebar-tasks'

const PROVIDER_LABELS: Record<TaskProvider, string> = {
  github: 'GitHub',
  gitlab: 'GitLab',
  linear: 'Linear',
  jira: 'Jira'
}

type LoadState = {
  tasks: SidebarTask[]
  loading: boolean
  error: string | null
  totalCount: number | null
}

export default function TasksPanel(): React.JSX.Element {
  const t = useTranslate()
  const rawProviders = useAppStore((s) => s.settings?.visibleTaskProviders)
  const defaultSource = useAppStore((s) => s.settings?.defaultTaskSource)
  const preflightStatus = useAppStore((s) => s.preflightStatus)
  const preflightStatusContextKey = useAppStore((s) => s.preflightStatusContextKey)
  const expectedPreflightContextKey = useAppStore((s) =>
    localPreflightContextKey(getLocalPreflightContext(s))
  )
  const linearStatusConnected = useAppStore((s) => s.linearStatus.connected)
  const linearStatusContextKey = useAppStore((s) => s.linearStatusContextKey)
  const providerRuntimeContextKey = useAppStore((s) => getProviderRuntimeContextKey(s.settings))
  const preferredProviders = React.useMemo(
    () => normalizeVisibleTaskProviders(rawProviders),
    [rawProviders]
  )
  const preflightStatusCurrent = preflightStatusContextKey === expectedPreflightContextKey
  const gitlabInstalled = preflightStatusCurrent && preflightStatus?.glab?.installed === true
  const linearConnected =
    linearStatusContextKey === providerRuntimeContextKey && linearStatusConnected === true
  const providers = React.useMemo(
    () =>
      restoreAvailableDefaultTaskProvider(
        preferredProviders,
        { gitlabInstalled, linearConnected },
        defaultSource ?? 'github'
      ),
    [defaultSource, gitlabInstalled, linearConnected, preferredProviders]
  )
  const [chosen, setChosen] = React.useState<TaskProvider | null>(null)
  const provider = resolveVisibleTaskProvider(chosen ?? defaultSource, providers)
  const repoId = useAppStore((s) => {
    const worktreeId = selectRightSidebarOwnerWorktreeId(s)
    return worktreeId ? (s.getKnownWorktreeById(worktreeId)?.repoId ?? null) : null
  })
  const repo = useRepoById(repoId)
  const [state, setState] = React.useState<LoadState>({
    tasks: [],
    loading: true,
    error: null,
    totalCount: null
  })

  React.useEffect(() => {
    let cancelled = false
    setState({ tasks: [], loading: true, error: null, totalCount: null })
    loadSidebarTasks(provider, repo ?? null, (totalCount) => {
      if (!cancelled) {
        setState((prev) => ({ ...prev, totalCount }))
      }
    }).then(
      ({ tasks, error }) =>
        !cancelled && setState((prev) => ({ ...prev, tasks, loading: false, error })),
      (error: unknown) =>
        !cancelled &&
        setState({ tasks: [], loading: false, error: String(error), totalCount: null })
    )
    return () => {
      cancelled = true
    }
  }, [provider, repo])

  const openInTasksPage = (data: TaskPageData, url?: string): void => {
    // Why: other windows can only route to the main window's list, which drops the chosen item.
    if (url && !isMainWindow()) {
      openAppHttpLink(url)
      return
    }
    appStoreActions.openTaskPage({ taskSource: provider, preselectedRepoId: repo?.id, ...data })
  }

  const openPageLabel = t('right.sidebar.tasks.openPage', 'Open Tasks page')
  const countLabel =
    state.loading || (state.error && state.totalCount === null)
      ? null
      : state.totalCount !== null
        ? state.totalCount === 1
          ? t('right.sidebar.tasks.issueCountOne', '{{count}} issue', { count: state.totalCount })
          : t('right.sidebar.tasks.issueCountOther', '{{count}} issues', {
              count: state.totalCount
            })
        : state.tasks.length >= PER_REPO_FETCH_LIMIT
          ? t('right.sidebar.tasks.issueCountAtLeast', '{{count}}+ issues', {
              count: PER_REPO_FETCH_LIMIT
            })
          : state.tasks.length === 1
            ? t('right.sidebar.tasks.issueCountOne', '{{count}} issue', {
                count: state.tasks.length
              })
            : t('right.sidebar.tasks.issueCountOther', '{{count}} issues', {
                count: state.tasks.length
              })

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 p-2">
      {providers.length > 1 ? (
        <ToggleGroup
          type="single"
          value={provider}
          // Why: clicking the selected item again emits an empty value; keep it selected.
          onValueChange={(value) => setChosen(providers.find((id) => id === value) ?? chosen)}
          variant="segmented-bar"
        >
          {providers.map((id) => (
            <ToggleGroupItem key={id} value={id}>
              <span className="min-w-0 truncate">{PROVIDER_LABELS[id]}</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      ) : null}
      <ul className="min-h-0 flex-1 overflow-y-auto scrollbar-sleek">
        {state.tasks.map((task) => (
          <li key={task.key}>
            <button
              type="button"
              onClick={() => openInTasksPage(task.open, task.url)}
              className="flex w-full flex-col rounded-md px-2 py-1.5 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="line-clamp-2 text-[13px]">{task.title}</span>
              <span className="text-xs text-muted-foreground">{task.detail}</span>
            </button>
          </li>
        ))}
      </ul>
      {state.loading ? (
        <p role="status" className="text-xs text-muted-foreground">
          {t('right.sidebar.tasks.loading', 'Loading tasks…')}
        </p>
      ) : state.error ? (
        <p role="alert" className="text-xs text-destructive">
          {state.error}
        </p>
      ) : state.tasks.length === 0 ? (
        <p role="status" className="text-xs text-muted-foreground">
          {t('right.sidebar.tasks.empty', 'No open tasks')}
        </p>
      ) : null}
      <Button
        variant="ghost-muted"
        size="xs"
        className="w-full justify-between tabular-nums"
        onClick={() => openInTasksPage({})}
        aria-label={countLabel ? `${countLabel} — ${openPageLabel}` : openPageLabel}
      >
        <span>{countLabel ?? openPageLabel}</span>
        <RiArrowRightSLine aria-hidden />
      </Button>
    </div>
  )
}
