import React, { useRef } from 'react'
import { RiRefreshLine } from '@remixicon/react'
import { Button } from '@/components/ui/button'
import { DropdownMenuItem } from '@/components/ui/dropdown-menu'
import { useTranslate } from '@/i18n/use-translate'

export const OPTIONS_MENU_ATTR = { 'data-usage-options-menu': '' } as const

/**
 * Lets a popup trigger also be a menu item, since Radix menus swallow Tab and only roving focus
 * reaches items. The item claims Enter/Space, so its select opens the popup; a pointer press
 * already toggled it, so that press's select must not reopen it.
 */
export function useTriggerMenuItem(setOpen: (open: boolean) => void) {
  const pressed = useRef(false)
  return {
    onPointerDownCapture: () => {
      pressed.current = true
    },
    onKeyDownCapture: () => {
      pressed.current = false
    },
    onSelect: (event: Event) => {
      event.preventDefault()
      if (!pressed.current) {
        setOpen(true)
      }
      pressed.current = false
    }
  }
}

/** Portaled usage header popovers (options and machine picker) sit outside the usage menu's DOM. */
export function isUsageOptionsMenuTarget(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest('[data-usage-options-menu]') !== null
}

/** Right-rail header refresh button paired beside UsageOptionsMenu. */
export function UsageHeaderRefreshButton({
  disabled,
  isRefreshing,
  onRefresh
}: {
  disabled: boolean
  isRefreshing: boolean
  onRefresh: () => void
}): React.JSX.Element {
  const t = useTranslate()
  return (
    <DropdownMenuItem
      asChild
      onSelect={(event) => {
        event.preventDefault()
        onRefresh()
      }}
      disabled={disabled}
    >
      <Button
        variant="ghost-muted"
        size="icon-xs"
        type="button"
        disabled={disabled}
        aria-label={t('auto.components.status.bar.StatusBar.3325d996cb', 'Refresh rate limits')}
      >
        <RiRefreshLine size={12} className={isRefreshing ? 'animate-spin' : ''} />
      </Button>
    </DropdownMenuItem>
  )
}
