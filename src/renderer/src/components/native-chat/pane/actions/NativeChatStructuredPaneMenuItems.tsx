import { useAgentStatus } from '@/runtime/agent-status/use-agent-status'
import { RiCloseLine } from '@remixicon/react'
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut
} from '@/components/ui/dropdown-menu'
import { useShortcutLabel } from '@/lib/keyboard/useShortcutLabel'
import { NativeChatProviderSessionIdMenuItem } from './NativeChatProviderSessionIdMenuItem'
import { NativeChatCopyOrcaSessionIdMenuItem } from './NativeChatCopyOrcaSessionIdMenuItem'
import { useStructuredChatPaneActions } from './use-structured-chat-pane-actions'
import { chatPaneKey } from '../../../../../../shared/agent-session/view/structured-agent-session-projection'

export function NativeChatStructuredPaneMenuItems({
  pane,
  leadingSeparator,
  resolveOrcaSessionId
}: {
  pane: { tabId: string; worktreeId: string; groupId: string; sessionId: string }
  leadingSeparator: boolean
  resolveOrcaSessionId?: () => Promise<string | null>
}): React.JSX.Element {
  const actions = useStructuredChatPaneActions(pane.tabId, pane.worktreeId, pane.groupId)
  const closeShortcut = useShortcutLabel('tab.close')
  // Why: hashing the key inside the selector would rerun it on every store write.
  const paneKey = chatPaneKey(pane.sessionId)
  const providerSessionId = useAgentStatus(paneKey)?.providerSession?.id
  const hasProviderItems = Boolean(providerSessionId || resolveOrcaSessionId)
  return (
    <>
      {leadingSeparator && (hasProviderItems || actions.canClosePane) ? (
        <DropdownMenuSeparator />
      ) : null}
      {providerSessionId ? (
        <NativeChatProviderSessionIdMenuItem sessionId={providerSessionId} />
      ) : null}
      {resolveOrcaSessionId ? (
        <NativeChatCopyOrcaSessionIdMenuItem resolveOrcaSessionId={resolveOrcaSessionId} />
      ) : null}
      {actions.canClosePane ? (
        <>
          {hasProviderItems ? <DropdownMenuSeparator /> : null}
          <DropdownMenuItem variant="destructive" onSelect={actions.onClosePane}>
            <RiCloseLine />
            {actions.closeLabel}
            <DropdownMenuShortcut>{closeShortcut}</DropdownMenuShortcut>
          </DropdownMenuItem>
        </>
      ) : null}
    </>
  )
}
