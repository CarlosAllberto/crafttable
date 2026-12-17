import { RiArrowDownLine, RiArrowUpLine } from '@remixicon/react'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/i18n/use-translate'

/** Sits in the panel's tab bar, or floats at its top when a lone terminal has none. */
export function TerminalPanelActions({
  isMaximized,
  onToggleMaximize
}: {
  isMaximized: boolean
  onToggleMaximize: () => void
}): React.JSX.Element {
  const t = useTranslate()
  const maximizeLabel = isMaximized
    ? t('components.tabGroup.TerminalPanelActions.restore', 'Restore terminal size')
    : t('components.tabGroup.TerminalPanelActions.maximize', 'Maximize terminal')
  const MaximizeIcon = isMaximized ? RiArrowDownLine : RiArrowUpLine
  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label={maximizeLabel}
        title={maximizeLabel}
        aria-pressed={isMaximized}
        onClick={onToggleMaximize}
      >
        <MaximizeIcon className="size-3" />
      </Button>
    </div>
  )
}
