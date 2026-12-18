import type { DiscoveredSkill } from '../../../../../shared/skills/discovery/skills'
import { isClipboardTextByteLengthOverLimit } from '../../../../../shared/clipboard/clipboard-text'
import {
  composeQuickOpenText,
  toComposedSearchQuery
} from '../../../../../shared/quick-open/quick-open-path-search'
import { skillMatchesAgent } from './skill-agent-filter'

export type SkillsFilterCategory = 'all' | 'my-skills' | 'bundled' | 'plugin'

export type SkillsFilterState = {
  query: string
  sourceKind: SkillsFilterCategory
  /** Owning agent id, or 'all'. Resolved from the root a skill was found in. */
  agent: string
}

export function isMySkill(
  skill: Pick<DiscoveredSkill, 'sourceKind' | 'externallyInstalled'>
): boolean {
  return skill.sourceKind === 'home' && !skill.externallyInstalled
}

function matchesSkillsCategory(
  skill: Pick<DiscoveredSkill, 'sourceKind' | 'externallyInstalled'>,
  category: SkillsFilterCategory
): boolean {
  switch (category) {
    case 'all':
      return true
    case 'my-skills':
      return isMySkill(skill)
    case 'bundled':
      return skill.sourceKind === 'bundled'
    case 'plugin':
      return skill.sourceKind === 'plugin'
  }
}

export const SKILLS_FILTER_QUERY_MAX_BYTES = 2 * 1024

export function isSkillsFilterQueryTooLarge(
  query: string,
  maxBytes = SKILLS_FILTER_QUERY_MAX_BYTES
): boolean {
  return isClipboardTextByteLengthOverLimit(query, maxBytes)
}

function normalize(value: string): string {
  return value.trim().toLowerCase()
}

// Keyed by the catalog's skill objects, so each name is composed once per load, not per keystroke.
const composedSkillNames = new WeakMap<DiscoveredSkill, string>()

function composedSkillName(skill: DiscoveredSkill): string {
  let composed = composedSkillNames.get(skill)
  if (composed === undefined) {
    composed = composeQuickOpenText(skill.name.toLowerCase())
    composedSkillNames.set(skill, composed)
  }
  return composed
}

export function filterSkills(
  skills: readonly DiscoveredSkill[],
  filters: SkillsFilterState,
  agentByRootPath: ReadonlyMap<string, string> = new Map(),
  sourceLabels: ReadonlyMap<string, string> = new Map()
): DiscoveredSkill[] {
  if (isSkillsFilterQueryTooLarge(filters.query)) {
    return []
  }
  const query = normalize(filters.query)
  // Why: macOS can store a skill folder's name decomposed (NFD) while typed text is composed (NFC).
  const { composed: composedQuery } = toComposedSearchQuery(query)
  return skills.filter((skill) => {
    if (!matchesSkillsCategory(skill, filters.sourceKind)) {
      return false
    }
    if (!skillMatchesAgent(skill, filters.agent, agentByRootPath)) {
      return false
    }
    if (!query) {
      return true
    }
    const haystack = [
      skill.name,
      skill.description ?? '',
      // Search what the row shows: the translated source label.
      sourceLabels.get(skill.sourceLabel) ?? skill.sourceLabel,
      skill.directoryPath,
      skill.providers.join(' ')
    ]
      .join(' ')
      .toLowerCase()
    return (
      haystack.includes(query) ||
      (composedQuery !== null && composedSkillName(skill).includes(composedQuery))
    )
  })
}

export function countSkillsBySource(
  skills: readonly DiscoveredSkill[]
): Record<Exclude<SkillsFilterCategory, 'all'>, number> {
  return skills.reduce<Record<Exclude<SkillsFilterCategory, 'all'>, number>>(
    (counts, skill) => {
      if (isMySkill(skill)) {
        counts['my-skills'] += 1
      } else if (skill.sourceKind === 'bundled') {
        counts.bundled += 1
      } else if (skill.sourceKind === 'plugin') {
        counts.plugin += 1
      }
      return counts
    },
    { 'my-skills': 0, bundled: 0, plugin: 0 }
  )
}
