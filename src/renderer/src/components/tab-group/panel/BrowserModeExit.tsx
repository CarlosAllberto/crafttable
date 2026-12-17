import { RiArrowLeftLine } from '@remixicon/react'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/i18n/use-translate'
import { useAppStore } from '@/store'
import { closeBrowserMode } from '@/store/browser-mode/browser-mode'

export function BrowserModeExit(): React.JSX.Element {
  const t = useTranslate()
  const label = t('components.tabGroup.BrowserModeExit.back', 'Close browser')
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={label}
      title={label}
      onClick={() => closeBrowserMode(useAppStore.getState())}
    >
      <RiArrowLeftLine className="size-3.5" />
    </Button>
  )
}
