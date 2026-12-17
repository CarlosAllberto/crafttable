import { describe, expect, it } from 'vitest'
import { resolveTerminalDockPlacement } from './terminal-dock-placement'

type State = Parameters<typeof resolveTerminalDockPlacement>[0]

const state = (tabs: [groupId: string, contentType: string][], position?: string): State => {
  const fields = {
    settings: { terminalDockPosition: position },
    groupsByWorktree: { w: [{ id: 'main' }, { id: 'dock' }] },
    activeGroupIdByWorktree: { w: 'main' },
    unifiedTabsByWorktree: {
      w: tabs.map(([groupId, contentType], i) => ({ groupId, contentType, entityId: `t${i}` }))
    },
    tabsByWorktree: {}
  }
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: the resolver only reads these fields
  return fields as unknown as State
}

describe('resolveTerminalDockPlacement', () => {
  it('keeps shell terminals out of panes that hold other tabs', () => {
    expect(resolveTerminalDockPlacement(state([['main', 'editor']]), 'w').split).toEqual({
      sourceGroupId: 'main',
      splitDirection: 'down',
      spanAll: true
    })
    expect(
      resolveTerminalDockPlacement(
        state([
          ['main', 'editor'],
          ['dock', 'terminal']
        ]),
        'w'
      )
    ).toEqual({ groupId: 'dock' })
    expect(resolveTerminalDockPlacement(state([]), 'w').split?.sourceGroupId).toBe('main')
  })
})
