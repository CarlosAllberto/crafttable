import React from 'react'
import { RiSettings3Line } from '@remixicon/react'
import type { ActiveRightSidebarTab } from '../../../../../shared/ui-chrome/ui-chrome-types'
import { cn } from '@/lib/class-names'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { keepPaneFocusPressProps } from '@/lib/overlay-interaction/focus-keeping-press'
import { useTranslate } from '@/i18n/use-translate'
import { appStoreActions } from '@/store/actions'
import {
  setBotSettingsPlace,
  useBotSettingsPlace
} from '@/components/bots/settings-view/bot-settings-place'
import { RIGHT_SIDEBAR_HEADER_NO_DRAG_CLASS_NAME } from '../layout/right-sidebar-titlebar-drag-regions'

export function BotSidebarSettingsButton({
  botId,
  layout,
  activeTab
}: {
  botId: string | null
  layout: 'top' | 'side'
  activeTab: ActiveRightSidebarTab
}): React.JSX.Element | null {
  const t = useTranslate()
  const settingsOpen = useBotSettingsPlace('panel', botId ?? '') !== null
  if (!botId) {
    return null
  }
  const active = settingsOpen && activeTab === 'bot-activity'
  const label = t('bots.row.settings', 'Bot settings…')
  const isTop = layout === 'top'
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          className={cn(
            'relative flex shrink-0 items-center justify-center transition-colors',
            RIGHT_SIDEBAR_HEADER_NO_DRAG_CLASS_NAME,
            isTop
              ? cn(
                  'h-7 w-7 rounded-md focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
                  active
                    ? 'bg-pill-active-bg text-tab-active-foreground'
                    : 'text-tab-inactive-foreground hover:bg-pill-hover-bg hover:text-tab-active-foreground'
                )
              : cn(
                  'group h-10 w-10 focus-visible:outline-none',
                  active
                    ? 'text-tab-active-foreground'
                    : 'text-tab-inactive-foreground hover:text-tab-active-foreground'
                )
          )}
          onClick={() => {
            if (active) {
              setBotSettingsPlace('panel', null)
            } else {
              setBotSettingsPlace('panel', { botId, page: null })
              appStoreActions.setRightSidebarTab('bot-activity')
            }
          }}
          {...keepPaneFocusPressProps}
          aria-label={label}
          aria-pressed={active}
          data-bot-panel-gear=""
        >
          {isTop ? (
            <RiSettings3Line size={14} />
          ) : (
            <span
              className={cn(
                'flex size-7 items-center justify-center rounded-md transition-colors group-focus-visible:ring-1 group-focus-visible:ring-ring',
                active ? 'bg-pill-active-bg' : 'bg-pill-bg group-hover:bg-pill-hover-bg'
              )}
            >
              <RiSettings3Line size={18} />
            </span>
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent side={isTop ? 'bottom' : 'left'} sideOffset={6}>
        {label}
      </TooltipContent>
    </Tooltip>
  )
}
