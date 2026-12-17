import React from 'react'
import { RiAlertLine, RiCheckLine, RiInformationLine } from '@remixicon/react'

export function WorkspaceCleanupRunOutcomeIcon({
  hasFailures,
  keptOnly = false
}: {
  hasFailures: boolean
  keptOnly?: boolean
}): React.JSX.Element {
  if (hasFailures) {
    return <RiAlertLine className="size-4 shrink-0 text-status-warning-text" aria-hidden="true" />
  }
  if (keptOnly) {
    return (
      <RiInformationLine className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    )
  }
  return <RiCheckLine className="size-4 shrink-0 text-status-success" aria-hidden="true" />
}
