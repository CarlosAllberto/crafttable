import { useAppStore } from '@/store'
import { consumeLinearIssueRead } from '@/store/slices/linear/linear-issue-read-lifecycle'
import { getTaskPageRepoSourceContext } from '@/lib/work-items/task-repo-source-context'
import { listGitLabWorkItemsForSource } from '@/lib/work-items/gitlab/gitlab-work-item-source-lookup'
import { getGitHubLandingQuery } from '../../../../../shared/work-items/task-github-search'
import { stripRepoQualifiers } from '../../../../../shared/work-items/task-query'
import { getTaskEligibleRepos } from '../../../../../shared/work-items/task-repo-selection'
import { PER_REPO_FETCH_LIMIT } from '../../../../../shared/work-items/work-item-pagination'
import type { TaskProvider } from '../../../../../shared/work-items/task-providers'
import type { Repo } from '../../../../../shared/repository/repo-types'
import type { LinearIssue } from '../../../../../shared/linear/issue-types'
import type { LinearCollectionResult } from '../../../../../shared/linear/workspace-types'
import type { TaskPageData } from '@/store/slices/ui/ui-slice-contract-core'

export type SidebarTask = {
  key: string
  title: string
  detail: string
  url: string
  open: TaskPageData
}

export type SidebarTasksResult = { tasks: SidebarTask[]; error: string | null }

// GitHub and GitLab follow the open project; Linear and Jira have no project link, so they list all.
export async function loadSidebarTasks(
  provider: TaskProvider,
  activeRepo: Repo | null,
  onTotalCount?: (totalCount: number) => void
): Promise<SidebarTasksResult> {
  const state = useAppStore.getState()
  if (provider === 'linear') {
    let result: LinearCollectionResult<LinearIssue> = { items: [] }
    await consumeLinearIssueRead(
      state.listLinearIssues({ kind: 'list', filter: 'all', limit: PER_REPO_FETCH_LIMIT }),
      undefined,
      (data) => {
        result = data ?? result
      }
    )
    return {
      tasks: result.items.map((issue) => ({
        key: issue.id,
        title: issue.title,
        detail: `${issue.identifier} · ${issue.state.name}`,
        url: issue.url,
        open: { openLinearIssue: issue }
      })),
      error: result.errors?.[0]?.message ?? null
    }
  }
  if (provider === 'jira') {
    const issues = await state.listJiraIssues('assigned', PER_REPO_FETCH_LIMIT)
    return {
      tasks: issues.map((issue) => ({
        key: `${issue.siteId}:${issue.key}`,
        title: issue.title,
        detail: `${issue.key} · ${issue.status.name}`,
        url: issue.url,
        open: { openJiraIssue: issue }
      })),
      error: null
    }
  }
  const eligible = getTaskEligibleRepos(state.repos)
  const own = eligible.filter((repo) => repo.id === activeRepo?.id)
  // A folder workspace has no repository to filter by, so it lists every project.
  const repos = own.length > 0 ? own : eligible
  const query = stripRepoQualifiers(
    getGitHubLandingQuery(state.taskResumeState, state.settings?.defaultTaskViewPreset)
  )
  const repoRequests = repos.map((repo) => ({
    repo,
    sourceContext: getTaskPageRepoSourceContext(repo, provider)
  }))
  if (provider === 'github' && onTotalCount) {
    if (repoRequests.length === 0) {
      onTotalCount(0)
    } else {
      void state
        .countWorkItemsAcrossRepos(
          repoRequests.map(({ repo, sourceContext }) => ({
            repoId: repo.id,
            path: repo.path,
            executionHostId: repo.executionHostId,
            sourceContext
          })),
          query,
          PER_REPO_FETCH_LIMIT
        )
        .then((result) => {
          if (result) {
            onTotalCount(result.totalCount)
          }
        })
        .catch(() => undefined)
    }
  }
  const results = await Promise.allSettled(
    repoRequests.map(async ({ repo, sourceContext }): Promise<SidebarTask[]> => {
      if (provider === 'gitlab') {
        const result = await listGitLabWorkItemsForSource({
          repoPath: repo.path,
          repoId: repo.id,
          sourceContext,
          state: 'opened'
        })
        if (result.error) {
          throw new Error(result.error.message)
        }
        return result.items.map((item) => ({
          key: `${repo.id}:${item.id}`,
          title: item.title,
          detail: `${repo.displayName} ${item.type === 'mr' ? '!' : '#'}${item.number}`,
          url: item.url,
          open: { openGitLabWorkItem: item, openGitLabSourceContext: sourceContext }
        }))
      }
      const items = await state.fetchWorkItems(repo.id, repo.path, PER_REPO_FETCH_LIMIT, query, {
        sourceContext
      })
      return (items ?? []).map((item) => ({
        key: `${repo.id}:${item.id}`,
        title: item.title,
        detail: `${repo.displayName} #${item.number}`,
        url: item.url,
        open: { openGitHubWorkItem: item, openGitHubSourceContext: sourceContext }
      }))
    })
  )
  const failed = results.find((result) => result.status === 'rejected')
  return {
    tasks: results.flatMap((result) => (result.status === 'fulfilled' ? result.value : [])),
    error: failed ? String(failed.reason) : null
  }
}
