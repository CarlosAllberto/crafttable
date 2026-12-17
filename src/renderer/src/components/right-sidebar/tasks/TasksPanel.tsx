import React from 'react'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useAppStore } from '@/store'
import { appStoreActions } from '@/store/actions'
import { useRepoById } from '@/store/repos/use-repository-catalog'
import { useTranslate } from '@/i18n/use-translate'
import { openAppHttpLink } from '@/lib/browser/navigation/app-http-link-open'
import { isMainWindow } from '@/lib/workspace/ownership/window-ownership-client'
import { selectRightSidebarOwnerWorktreeId } from '@/lib/workspace/creation/worktree-creation-surface'
import {
  normalizeVisibleTaskProviders,
  resolveVisibleTaskProvider,
  type TaskProvider
} from '../../../../../shared/work-items/task-providers'
import type { TaskPageData } from '@/store/slices/ui/ui-slice-contract-core'
import { loadSidebarTasks, type SidebarTask } from './load-sidebar-tasks'

const PROVIDER_LABELS: Record<TaskProvider, string> = {
  github: 'GitHub',
  gitlab: 'GitLab',
  linear: 'Linear',
  jira: 'Jira'
}

type LoadState = { tasks: SidebarTask[]; loading: boolean; error: string | null }

export default function TasksPanel(): React.JSX.Element {
  const t = useTranslate()
  const rawProviders = useAppStore((s) => s.settings?.visibleTaskProviders)
  const defaultSource = useAppStore((s) => s.settings?.defaultTaskSource)
  const providers = React.useMemo(() => normalizeVisibleTaskProviders(rawProviders), [rawProviders])
  const [chosen, setChosen] = React.useState<TaskProvider | null>(null)
  const provider = resolveVisibleTaskProvider(chosen ?? defaultSource, providers)
  const repoId = useAppStore((s) => {
    const worktreeId = selectRightSidebarOwnerWorktreeId(s)
    return worktreeId ? (s.getKnownWorktreeById(worktreeId)?.repoId ?? null) : null
  })
  const repo = useRepoById(repoId)
  const [state, setState] = React.useState<LoadState>({ tasks: [], loading: true, error: null })

  React.useEffect(() => {
    let cancelled = false
    setState({ tasks: [], loading: true, error: null })
    loadSidebarTasks(provider, repo ?? null).then(
      ({ tasks, error }) => !cancelled && setState({ tasks, loading: false, error }),
      (error: unknown) =>
        !cancelled && setState({ tasks: [], loading: false, error: String(error) })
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

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 p-2">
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
      <Button variant="outline" size="sm" onClick={() => openInTasksPage({})}>
        {t('right.sidebar.tasks.openPage', 'Open Tasks page')}
      </Button>
    </div>
  )
}
