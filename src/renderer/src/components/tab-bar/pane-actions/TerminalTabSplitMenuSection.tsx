import { ContextMenuSeparator } from '@/components/ui/context-menu'
import { TabWorkspaceLayoutMenuSection } from './TabWorkspaceLayoutMenuSection'

export function TerminalTabSplitMenuSection({
  unifiedTabId,
  groupId,
  trailingSeparator = false
}: {
  unifiedTabId: string
  groupId: string
  trailingSeparator?: boolean
}): React.JSX.Element {
  return (
    <>
      <TabWorkspaceLayoutMenuSection unifiedTabId={unifiedTabId} groupId={groupId} />
      {trailingSeparator ? <ContextMenuSeparator /> : null}
    </>
  )
}
