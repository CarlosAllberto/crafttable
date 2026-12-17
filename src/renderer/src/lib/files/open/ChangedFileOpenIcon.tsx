import { RiEyeLine, RiFileTextLine, RiGlobalLine } from '@remixicon/react'
import type { ChangedFileOpenTarget } from './changed-file-view'

export function ChangedFileOpenIcon({
  target,
  className
}: {
  target: ChangedFileOpenTarget
  className?: string
}): React.JSX.Element {
  const Icon =
    target === 'orca-browser' ? RiGlobalLine : target === 'editor' ? RiFileTextLine : RiEyeLine
  return <Icon aria-hidden className={className} />
}
