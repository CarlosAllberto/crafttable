import { ContextMenuSeparator } from '@/components/ui/context-menu'
import { TabWindowMenuItems } from './TabWindowMenuItems'
import { useTabWindowMenuModel } from './tab-window-menu-model'

export function TabWorkspaceLayoutMenuSection({
  unifiedTabId,
  groupId,
  leadingSeparator = false,
  trailingSeparator = false
}: {
  unifiedTabId: string
  groupId: string
  leadingSeparator?: boolean
  trailingSeparator?: boolean
}): React.JSX.Element | null {
  const windowModel = useTabWindowMenuModel({
    tabId: unifiedTabId,
    groupId,
    scope: 'tab'
  })
  if (!windowModel) {
    return null
  }
  if (!windowModel.canMoveToNewWindow && windowModel.destinations.length === 0) {
    return null
  }

  return (
    <>
      {leadingSeparator ? <ContextMenuSeparator /> : null}
      <TabWindowMenuItems model={windowModel} menuKind="context" />
      {trailingSeparator ? <ContextMenuSeparator /> : null}
    </>
  )
}
