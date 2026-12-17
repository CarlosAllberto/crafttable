import React from 'react'
import { requestScrollToCurrentWorkspaceReveal } from '@/lib/workspace/navigation/scroll-to-current-workspace-status'
import { useTranslate } from '@/i18n/use-translate'
import { useSidebarRevealUnavailableReason } from '../../sidebar-reveal-target-state'
import type { SidebarRevealNoneReason } from '../../../../../../shared/sidebar-list/sidebar-reveal-target'

function useReasonText(reason: SidebarRevealNoneReason | null): string | null {
  const t = useTranslate()
  switch (reason) {
    case null:
      return null
    case 'no-workspace':
      return t('sidebar.revealCurrent.noWorkspace', 'Nothing is open')
    case 'full-page-view':
      return t('sidebar.revealCurrent.fullPageView', 'This page has no row in the sidebar')
    case 'archived':
      return t('sidebar.revealCurrent.archived', 'Archived workspaces aren’t listed in the sidebar')
    case 'bots-off':
      return t('sidebar.revealCurrent.botsOff', 'Bots are turned off, so this bot isn’t listed')
    case 'bot-hidden':
      return t('sidebar.revealCurrent.botHidden', 'This bot is paused and hidden by Bot options')
  }
}

export type RevealCurrentControl = {
  label: string
  /** Why nothing can be revealed right now; null when the control works. */
  reasonText: string | null
  ariaLabel: string
  tooltip: React.ReactNode
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void
}

/** Label, off-state reason and action used by the app rail button. */
export function useRevealCurrentControl(): RevealCurrentControl {
  const t = useTranslate()
  const reasonText = useReasonText(useSidebarRevealUnavailableReason())
  const label = t('sidebar.revealCurrent.label', 'Reveal current')
  return {
    label,
    reasonText,
    ariaLabel: reasonText === null ? label : `${label}. ${reasonText}`,
    tooltip:
      reasonText === null ? (
        label
      ) : (
        <span className="flex flex-col">
          <span>{label}</span>
          <span className="opacity-75">{reasonText}</span>
        </span>
      ),
    onClick: (event) => {
      if (reasonText !== null) {
        event.preventDefault()
        return
      }
      requestScrollToCurrentWorkspaceReveal()
    }
  }
}
