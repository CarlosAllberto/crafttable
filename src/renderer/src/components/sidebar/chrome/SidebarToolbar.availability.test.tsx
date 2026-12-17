// @vitest-environment happy-dom

import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useAppStore } from '@/store'
import { getDefaultSettings } from '../../../../../shared/orca-profiles/constants'
import SidebarToolbar from './SidebarToolbar'

beforeEach(() => {
  vi.useFakeTimers()
  window.localStorage.clear()
  vi.spyOn(document, 'hasFocus').mockReturnValue(true)
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible')
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  useAppStore.setState(useAppStore.getInitialState(), true)
})

function renderToolbar(options: { appRail: boolean; boardAvailable: boolean }): HTMLElement {
  useAppStore.setState({
    settings: { ...getDefaultSettings('/home/test'), experimentalAppRail: options.appRail },
    // Eligible for the one-time "moved" hint, so a new profile proves it never sees it.
    persistedUIReady: true,
    featureInteractions: { 'workspace-board': { firstInteractedAt: 1, interactionCount: 1 } },
    workspaceBoardUsedBeforeLaunch: true
  })
  const { container } = render(
    <TooltipProvider>
      <SidebarToolbar
        workspaceBoardAvailable={options.boardAvailable}
        workspaceBoardOpen={false}
        onWorkspaceBoardToggle={() => {}}
      />
    </TooltipProvider>
  )
  act(() => {
    vi.advanceTimersByTime(0)
  })
  return container
}

const boardButton = (): HTMLElement | null =>
  screen.queryByRole('button', { name: 'Workspace board' })

it('keeps only the board in the footer for an existing profile without the rail', () => {
  renderToolbar({ appRail: false, boardAvailable: true })
  expect(boardButton()).not.toBeNull()
})

it('renders no footer row for a new profile', () => {
  const container = renderToolbar({ appRail: false, boardAvailable: false })
  expect(container.innerHTML).toBe('')
})

it.each([true, false])(
  'renders no footer row when the rail is on (board available: %s)',
  (boardAvailable) => {
    // The rail owns the board toggle.
    const container = renderToolbar({ appRail: true, boardAvailable })
    expect(container.innerHTML).toBe('')
  }
)
