import { RiCheckLine, RiErrorWarningLine, RiLoader4Line } from '@remixicon/react'
import { NoticeCloseButton } from '../../ui/notice-close-button'
import { useTranslate } from '@/i18n/use-translate'
import { openAppHttpLink } from '@/lib/browser/navigation/app-http-link-open'

export function UpdateCheckFeedback({
  icon,
  text,
  onClose,
  action
}: {
  icon: 'spinner' | 'check' | 'error'
  text: string
  onClose?: () => void
  action?: { label: string; url: string }
}): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex items-center gap-3 p-3">
      {onClose && (
        <NoticeCloseButton
          label={t('auto.components.UpdateCard.a726967bd3', 'Dismiss')}
          onClick={onClose}
        />
      )}
      <div className="shrink-0 text-muted-foreground">
        {icon === 'spinner' && <RiLoader4Line className="size-4 animate-spin" />}
        {icon === 'check' && <RiCheckLine className="size-4" />}
        {icon === 'error' && <RiErrorWarningLine className="size-4" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm truncate">{text}</p>
        {action && (
          <button
            type="button"
            className="text-xs text-muted-foreground underline hover:text-foreground mt-0.5"
            onClick={(event) => openAppHttpLink(action.url, { event })}
          >
            {action.label}
          </button>
        )}
      </div>
    </div>
  )
}
