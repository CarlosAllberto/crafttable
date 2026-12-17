import React from 'react'
import { useAppStore } from '@/store'
import { cn } from '@/lib/class-names'
import type { Repo } from '../../../../shared/repository/repo-types'
import {
  repoMarkKey,
  resolveRepoMarkAppearances,
  type RepoMarkAppearance
} from '../../../../shared/repository/appearance/repo-mark-appearance'
import {
  DEFAULT_REPO_BADGE_COLOR,
  resolveRepoBadgeColor
} from '../../../../shared/repository/appearance/repo-badge-color'
import { displayRepoIcon } from '../../../../shared/repository/appearance/repo-icon'
import { RepoIconGlyph } from './repo-icon'

export type RepoMarkRepo = Pick<
  Repo,
  'id' | 'badgeColor' | 'repoIcon' | 'addedAt' | 'executionHostId' | 'connectionId' | 'displayName'
>

// Every card asks for its mark; resolve the whole catalog once per repos snapshot.
const appearancesByRepos = new WeakMap<readonly Repo[], Map<string, RepoMarkAppearance>>()

function appearancesFor(repos: readonly Repo[]): Map<string, RepoMarkAppearance> {
  let appearances = appearancesByRepos.get(repos)
  if (!appearances) {
    appearances = resolveRepoMarkAppearances(repos)
    appearancesByRepos.set(repos, appearances)
  }
  return appearances
}

export function useRepoMarkAppearance(repo: RepoMarkRepo): RepoMarkAppearance {
  const repos = useAppStore((state) => state.repos)
  return (
    appearancesFor(repos).get(repoMarkKey(repo)) ??
    // A repo not in the catalog yet (e.g. mid-add) resolves on its own.
    resolveRepoMarkAppearances([repo]).get(repoMarkKey(repo)) ?? {
      icon: displayRepoIcon(repo.repoIcon),
      color: resolveRepoBadgeColor(repo.badgeColor)
    }
  )
}

const MARK_SIZES = {
  // Why: emoji glyphs scale with font size (0.9em), so the text size pins them to the icon box.
  sm: { box: 'size-4 rounded-[4px] text-xs', icon: 'size-3.5' },
  md: { box: 'size-4 rounded-[4px] text-xs', icon: 'size-3.5' }
} as const

export function RepoMarkView({
  appearance,
  size = 'sm',
  className
}: {
  appearance: RepoMarkAppearance
  size?: keyof typeof MARK_SIZES
  className?: string
}): React.JSX.Element {
  const sizes = MARK_SIZES[size]
  const repoIcon = appearance.icon
  const fills = repoIcon.type === 'image'
  const glyphSize = fills ? 'size-full' : sizes.icon
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden',
        sizes.box,
        className
      )}
    >
      <RepoIconGlyph
        repoIcon={repoIcon}
        color={appearance.color}
        className={glyphSize}
        iconClassName={glyphSize}
      />
    </span>
  )
}

/** The card-header mark: one tile shape for favicon and fallback icons. */
export function RepoMarkTile({
  appearance,
  className
}: {
  appearance: RepoMarkAppearance
  className?: string
}): React.JSX.Element {
  const repoIcon = appearance.icon
  const neutral = appearance.color === DEFAULT_REPO_BADGE_COLOR
  const image = repoIcon.type === 'image'
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[10px] text-[22px]',
        // Images fill the tile edge to edge; a hairline keeps dark avatars off the dark card.
        image && 'ring-1 ring-border ring-inset',
        className
      )}
    >
      <RepoIconGlyph
        repoIcon={repoIcon}
        color={neutral ? undefined : appearance.color}
        className={image ? 'size-full rounded-none' : 'size-[22px]'}
        iconClassName={image ? 'size-full rounded-none object-cover' : 'size-[22px]'}
      />
    </span>
  )
}

export function RepoMark({
  repo,
  size,
  className
}: {
  repo: RepoMarkRepo
  size?: keyof typeof MARK_SIZES
  className?: string
}): React.JSX.Element {
  const appearance = useRepoMarkAppearance(repo)
  return <RepoMarkView appearance={appearance} size={size} className={className} />
}
