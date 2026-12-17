import { RiArrowLeftRightLine } from '@remixicon/react'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/i18n/use-translate'

export function FilePanelActions({
  isMaximized,
  onToggleMaximize
}: {
  isMaximized: boolean
  onToggleMaximize: () => void
}): React.JSX.Element {
  const t = useTranslate()
  const label = isMaximized
    ? t('components.tabGroup.FilePanelActions.restore', 'Restore size')
    : t('components.tabGroup.FilePanelActions.maximize', 'Maximize')
  const Icon = RiArrowLeftRightLine
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={label}
      title={label}
      aria-pressed={isMaximized}
      onClick={onToggleMaximize}
    >
      <Icon className="size-3" />
    </Button>
  )
}
