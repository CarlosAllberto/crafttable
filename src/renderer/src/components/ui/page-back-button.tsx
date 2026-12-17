import { RiArrowLeftLine } from '@remixicon/react'
import { Button } from './button'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip'

export function PageBackButton({
  label,
  onBack
}: {
  label: string
  onBack: () => void
}): React.JSX.Element {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="secondary"
          size="icon-round"
          aria-label={label}
          onClick={onBack}
        >
          <RiArrowLeftLine />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
