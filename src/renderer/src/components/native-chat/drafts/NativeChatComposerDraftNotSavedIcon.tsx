import { RiErrorWarningLine } from '@remixicon/react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useTranslate } from '@/i18n/use-translate'

export function NativeChatComposerDraftNotSavedIcon({
  shown
}: {
  shown: boolean
}): React.JSX.Element | null {
  const t = useTranslate()
  if (!shown) {
    return null
  }
  const explanation = t(
    'components.native-chat.composer.draftNotSaved',
    "This draft couldn't be saved yet. CraftTable keeps trying."
  )
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span role="img" aria-label={explanation} className="inline-flex text-status-warning">
          <RiErrorWarningLine className="size-4" />
        </span>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={4}>
        {explanation}
      </TooltipContent>
    </Tooltip>
  )
}
