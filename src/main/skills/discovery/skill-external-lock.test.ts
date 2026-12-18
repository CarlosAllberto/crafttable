import { describe, expect, it } from 'vitest'
import { isExternallyInstalledSkill, parseExternalSkillLockNames } from './skill-external-lock'

describe('skill-external-lock', () => {
  it('parses valid v3 lockfile entries case-insensitively and ignores invalid payloads', () => {
    const names = parseExternalSkillLockNames(
      JSON.stringify({
        version: 3,
        skills: {
          'Orca-Cli': { source: 'stablyai/orca', skillFolderHash: 'abc' },
          bad: 'not-an-object',
          arr: []
        }
      })
    )
    expect([...names]).toEqual(['orca-cli'])
    expect([...parseExternalSkillLockNames('{bad')]).toEqual([])
    expect([...parseExternalSkillLockNames(JSON.stringify({ skills: ['a'] }))]).toEqual([])
  })

  it('flags only home skills matching lockfile folder or skill name', () => {
    const locked = new Set(['orca-cli', 'by-name'])
    expect(
      isExternallyInstalledSkill(
        { sourceKind: 'home', name: 'CLI', directoryPath: '/home/u/.agents/skills/Orca-Cli' },
        locked
      )
    ).toBe(true)
    expect(
      isExternallyInstalledSkill(
        { sourceKind: 'home', name: 'By-Name', directoryPath: '/home/u/.claude/skills/custom' },
        locked
      )
    ).toBe(true)
    expect(
      isExternallyInstalledSkill(
        { sourceKind: 'home', name: 'mine', directoryPath: '/home/u/.claude/skills/mine' },
        locked
      )
    ).toBe(false)
    for (const sourceKind of ['bundled', 'plugin', 'repo'] as const) {
      expect(
        isExternallyInstalledSkill(
          { sourceKind, name: 'orca-cli', directoryPath: '/home/u/.agents/skills/orca-cli' },
          locked
        )
      ).toBe(false)
    }
  })
})
