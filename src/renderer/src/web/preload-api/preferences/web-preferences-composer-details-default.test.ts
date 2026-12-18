// @vitest-environment happy-dom

import { afterEach, describe, expect, it } from 'vitest'
import { SETTINGS_STORAGE_KEY, UI_STORAGE_KEY } from '../web-storage'
import { getStoredSettings, writeStoredSettings } from './web-preferences-store'

describe('web composer details default', () => {
  afterEach(() => {
    window.localStorage.clear()
  })

  it('starts off for new browsers, resets legacy true once, and keeps explicit re-enables', () => {
    const fresh = getStoredSettings()
    expect(fresh.nativeChatComposerDetails).toBe(false)
    expect(fresh.nativeChatComposerDetailsDefaultedOff).toBe(true)
    window.localStorage.clear()

    window.localStorage.setItem(UI_STORAGE_KEY, JSON.stringify({ sidebarWidth: 280 }))
    expect(getStoredSettings().nativeChatComposerDetails).toBe(false)

    // Legacy browser that had true from the old default resets once to false.
    window.localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({ theme: 'dark', nativeChatComposerDetails: true })
    )
    const migrated = getStoredSettings()
    expect(migrated.nativeChatComposerDetails).toBe(false)
    expect(migrated.nativeChatComposerDetailsDefaultedOff).toBe(true)
    expect(JSON.parse(window.localStorage.getItem(SETTINGS_STORAGE_KEY) ?? '{}')).toMatchObject({
      nativeChatComposerDetails: false,
      nativeChatComposerDetailsDefaultedOff: true
    })

    // Re-enabling after the migration persists across reads.
    writeStoredSettings({ ...migrated, nativeChatComposerDetails: true })
    expect(getStoredSettings().nativeChatComposerDetails).toBe(true)

    window.localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({
        theme: 'dark',
        nativeChatComposerDetails: true,
        nativeChatComposerDetailsDefaultedOff: true
      })
    )
    expect(getStoredSettings().nativeChatComposerDetails).toBe(true)

    window.localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({ theme: 'dark', nativeChatComposerDetails: false })
    )
    expect(getStoredSettings().nativeChatComposerDetails).toBe(false)
    expect(JSON.parse(window.localStorage.getItem(SETTINGS_STORAGE_KEY) ?? '{}')).toMatchObject({
      nativeChatComposerDetails: false,
      nativeChatComposerDetailsDefaultedOff: true
    })
  })
})
