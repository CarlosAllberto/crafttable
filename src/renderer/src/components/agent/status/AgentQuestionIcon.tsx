import React from 'react'
import { RiQuestionAnswerLine } from '@remixicon/react'
import { cn } from '@/lib/class-names'

// Share the question glyph and --agent-question token across sidebar, tabs, dashboard and kanban; callers choose size.

type AgentQuestionIconProps = React.ComponentProps<typeof RiQuestionAnswerLine>

export function AgentQuestionIcon({
  className,
  ...props
}: AgentQuestionIconProps): React.JSX.Element {
  return (
    <RiQuestionAnswerLine
      {...props}
      className={cn('text-agent-question', className)}
      aria-hidden="true"
    />
  )
}
