import { describe, expect, it } from 'vitest'
import { parseBotPackage } from './bot-package'

function sharedAvatar(avatar: Record<string, unknown>) {
  const { bot, droppedKeys } = parseBotPackage({
    schemaVersion: 1,
    name: 'Release notes',
    avatar,
    purpose: 'Drafts release notes.',
    agentHint: 'claude',
    skills: [],
    tools: [],
    connectors: [],
    schedules: [],
    eventSuggestions: [],
    memory: []
  })
  return { avatar: bot.avatar, droppedKeys }
}

describe('a shared mascot look', () => {
  it("reads the sharer's background", () => {
    expect(sharedAvatar({ mascot: 'H1', color: '#000000' })).toEqual({
      avatar: { mascot: 'H1', color: '#000000' },
      droppedKeys: []
    })
  })

  it('opens a package from a sharer without a background', () => {
    expect(sharedAvatar({ mascot: 'H1' })).toEqual({
      avatar: { mascot: 'H1' },
      droppedKeys: []
    })
  })

  it('drops a color it cannot read and lists a field it does not know, as an older importer does', () => {
    expect(sharedAvatar({ mascot: 'H1', color: 'pink', sparkle: true })).toEqual({
      avatar: { mascot: 'H1' },
      droppedKeys: ['avatar.sparkle']
    })
  })
})
