import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { closeTestStores, createStore, testState, writeDataFile } from './persistence-test-harness'

vi.mock('electron', () => ({
  app: { getPath: () => testState.dir },
  safeStorage: { isEncryptionAvailable: () => false }
}))

const legacyProfile = (settings: Record<string, unknown>) => ({
  schemaVersion: 1,
  repos: [],
  worktreeMeta: {},
  settings,
  ui: {},
  githubCache: { pr: {}, issue: {} },
  workspaceSession: {}
})

describe('composer details default', () => {
  beforeEach(() => {
    testState.dir = mkdtempSync(join(tmpdir(), 'orca-composer-details-default-'))
  })

  afterEach(async () => {
    await closeTestStores()
    rmSync(testState.dir, { recursive: true, force: true })
  })

  it('starts off for new profiles and persists the migration guard', async () => {
    const fresh = createStore()
    expect(fresh.getSettings().nativeChatComposerDetails).toBe(false)
    expect(fresh.getSettings().nativeChatComposerDetailsDefaultedOff).toBe(true)
    await fresh.flushAsync()
    await closeTestStores()
    expect(createStore().getSettings().nativeChatComposerDetails).toBe(false)
  })

  it('migrates legacy profiles with true once to false and keeps explicit false', async () => {
    writeDataFile(legacyProfile({ theme: 'dark' }))
    expect(createStore().getSettings().nativeChatComposerDetails).toBe(false)
    await closeTestStores()

    writeDataFile(legacyProfile({ nativeChatComposerDetails: true }))
    const migrated = createStore()
    expect(migrated.getSettings().nativeChatComposerDetails).toBe(false)
    expect(migrated.getSettings().nativeChatComposerDetailsDefaultedOff).toBe(true)
    await migrated.flushAsync()
    await closeTestStores()

    writeDataFile(legacyProfile({ nativeChatComposerDetails: false }))
    expect(createStore().getSettings().nativeChatComposerDetails).toBe(false)
  })

  it('keeps an explicit true after the migration has run', async () => {
    writeDataFile(legacyProfile({ nativeChatComposerDetails: true }))
    const migrated = createStore()
    expect(migrated.getSettings().nativeChatComposerDetails).toBe(false)
    migrated.updateSettings({ nativeChatComposerDetails: true })
    await migrated.flushAsync()
    await closeTestStores()
    expect(createStore().getSettings().nativeChatComposerDetails).toBe(true)
    await closeTestStores()

    writeDataFile(
      legacyProfile({
        nativeChatComposerDetails: true,
        nativeChatComposerDetailsDefaultedOff: true
      })
    )
    expect(createStore().getSettings().nativeChatComposerDetails).toBe(true)
  })
})
