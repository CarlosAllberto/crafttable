import { describe, expect, it } from 'vitest'
import type { DiscoveredSkill } from '../../../../../shared/skills/discovery/skills'
import { countSkillsBySource, filterSkills } from './skills-filter'

function skill(
  name: string,
  folder: string,
  overrides: Partial<DiscoveredSkill> = {}
): DiscoveredSkill {
  const directoryPath = `/Users/me/.claude/skills/${folder}`
  return {
    id: `skill:${name}`,
    name,
    description: null,
    providers: ['claude'],
    sourceKind: 'home',
    sourceLabel: '~/.claude/skills',
    rootPath: '/Users/me/.claude/skills',
    directoryPath,
    skillFilePath: `${directoryPath}/SKILL.md`,
    installed: true,
    updatedAt: null,
    ...overrides
  }
}

describe('filterSkills', () => {
  it('finds a skill named decomposed (NFD) by typed composed text, in catalog order', () => {
    const decomposed = skill('한글'.normalize('NFD'), 'decomposed')
    const composed = skill('한글메모', 'composed')
    const filtered = filterSkills([decomposed, skill('review', 'review'), composed], {
      query: '한글',
      sourceKind: 'all',
      agent: 'all'
    })
    expect(filtered.map((item) => item.id)).toEqual([decomposed.id, composed.id])
  })

  it('includes only non-external home skills in my-skills filter and counts', () => {
    const mine = skill('my-local', 'my-local')
    const external = skill('npx-skill', 'npx-skill', { externallyInstalled: true })
    const repo = skill('repo-skill', 'repo-skill', { sourceKind: 'repo' })
    const bundled = skill('sys-skill', 'sys-skill', { sourceKind: 'bundled' })
    const plugin = skill('plug-skill', 'plug-skill', { sourceKind: 'plugin' })
    const all = [mine, external, repo, bundled, plugin]

    expect(
      filterSkills(all, { query: '', sourceKind: 'my-skills', agent: 'all' }).map((s) => s.id)
    ).toEqual([mine.id])
    expect(
      filterSkills(all, { query: '', sourceKind: 'bundled', agent: 'all' }).map((s) => s.id)
    ).toEqual([bundled.id])
    expect(
      filterSkills(all, { query: '', sourceKind: 'plugin', agent: 'all' }).map((s) => s.id)
    ).toEqual([plugin.id])
    expect(countSkillsBySource(all)).toEqual({
      'my-skills': 1,
      bundled: 1,
      plugin: 1
    })
  })
})
