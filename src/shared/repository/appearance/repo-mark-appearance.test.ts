import { describe, expect, it } from 'vitest'
import { repoMarkKey, resolveRepoMarkAppearances } from './repo-mark-appearance'

const favicon = {
  type: 'image',
  src: 'https://www.google.com/s2/favicons?domain=a.dev',
  source: 'favicon'
}

function iconFor(repoIcon: unknown) {
  const repo = { id: 'r', displayName: 'r', addedAt: 1, badgeColor: '#737373', repoIcon } as never
  return resolveRepoMarkAppearances([repo]).get(repoMarkKey(repo))?.icon
}

describe('resolveRepoMarkAppearances', () => {
  it('keeps detected favicons and ignores letters, emoji, avatars and custom glyphs', () => {
    expect(iconFor(favicon)).toEqual(favicon)
    for (const legacy of [
      null,
      { type: 'letters', text: 'OR' },
      { type: 'emoji', emoji: '🚀' },
      { type: 'lucide', name: 'Rocket' },
      { type: 'image', src: 'https://github.com/acme.png', source: 'github' }
    ]) {
      expect(iconFor(legacy)).toEqual({ type: 'lucide', name: 'Folder' })
    }
  })
})
