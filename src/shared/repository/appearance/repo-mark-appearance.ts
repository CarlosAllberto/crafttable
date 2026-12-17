import { getRepoExecutionHostId } from '../../execution-host/execution-host'
import type { Repo } from '../repo-types'
import { displayRepoIcon, type RepoIcon } from './repo-icon'
import { DEFAULT_REPO_BADGE_COLOR, normalizeRepoBadgeColor } from './repo-badge-color'

export type RepoMarkAppearance = {
  /** The detected favicon, or the neutral fallback glyph. */
  icon: RepoIcon
  /** Tint for the fallback glyph; images keep their own colors. */
  color: string
}

type RepoMarkInput = Pick<Repo, 'id' | 'badgeColor' | 'repoIcon' | 'addedAt' | 'displayName'> & {
  executionHostId?: Repo['executionHostId']
  connectionId?: Repo['connectionId']
}

// Same-ID repos can live on several hosts, so the host is part of the identity.
export function repoMarkKey(
  repo: Pick<RepoMarkInput, 'id' | 'executionHostId' | 'connectionId'>
): string {
  return `${getRepoExecutionHostId(repo)}\0${repo.id}`
}

/** Neutral is the stored default, so it means "pick for me" rather than an explicit choice. */
export function explicitRepoMarkColor(badgeColor: unknown): string | null {
  const normalized = normalizeRepoBadgeColor(badgeColor)
  return normalized && normalized !== DEFAULT_REPO_BADGE_COLOR ? normalized : null
}

/** Every mark is a favicon image or the neutral fallback glyph; color only tints the fallback. */
export function resolveRepoMarkAppearances(
  repos: readonly RepoMarkInput[]
): Map<string, RepoMarkAppearance> {
  const result = new Map<string, RepoMarkAppearance>()
  for (const repo of repos) {
    result.set(repoMarkKey(repo), {
      icon: displayRepoIcon(repo.repoIcon),
      color: explicitRepoMarkColor(repo.badgeColor) ?? DEFAULT_REPO_BADGE_COLOR
    })
  }
  return result
}
