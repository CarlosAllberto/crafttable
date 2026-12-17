import React, { useMemo } from 'react'
import { RiArrowDownSLine, RiChat3Line, RiDeleteBinLine, RiEditBoxLine } from '@remixicon/react'
import { useAppStore } from '@/store/index'
import { useTranslate } from '@/i18n/use-translate'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { getAgentLabel } from '@/lib/agent-catalog/agent-catalog'
import { AgentVariantIcon } from '@/components/agent/icons/AgentVariantIcon'
import { cn } from '@/lib/class-names'
import { activateAndRevealFolderWorkspace } from '@/lib/workspace/activation/worktree-activation'
import { isChatsGroup } from '../../../../../shared/project/groups/chats-group'
import {
  hideChatLanding,
  showChatLanding,
  useChatAgent,
  useChatLandingShown
} from './chat-landing-state'

/** Chat mode: New chat opens the empty chat; the agent picked here drives it; earlier chats list below. */
export function SidebarChatBody(): React.JSX.Element {
  const t = useTranslate()
  const groups = useAppStore((s) => s.projectGroups)
  const workspaces = useAppStore((s) => s.folderWorkspaces)
  const activeId = useAppStore((s) =>
    s.activeWorktreeId?.startsWith('folder:') ? s.activeWorktreeId.slice(7) : null
  )
  const landing = useChatLandingShown()
  const { agent, choices, setAgent } = useChatAgent()
  const chats = useMemo(() => {
    const ids = new Set(groups.filter(isChatsGroup).map((group) => group.id))
    return workspaces
      .filter((workspace) => ids.has(workspace.projectGroupId) && !workspace.isArchived)
      .sort((a, b) => b.lastActivityAt - a.lastActivityAt)
  }, [groups, workspaces])

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-1 px-2 py-2">
      <Button
        type="button"
        variant="ghost"
        className={cn(
          'h-8 w-full justify-start gap-2 px-2 text-[13px] font-medium',
          landing && 'bg-sidebar-accent'
        )}
        data-current={landing ? 'true' : undefined}
        onClick={showChatLanding}
      >
        <RiEditBoxLine className="size-4" />
        {t('sidebar.chat.new', 'New chat')}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost-muted"
            className="h-8 w-full justify-between gap-2 px-2 text-[13px]"
            disabled={!agent}
          >
            <span className="flex min-w-0 items-center gap-2">
              {agent ? <AgentVariantIcon agent={agent} size={14} /> : null}
              <span className="truncate">
                {agent ? getAgentLabel(agent) : t('sidebar.chat.noAgent', 'No agent')}
              </span>
            </span>
            <RiArrowDownSLine className="size-4 shrink-0" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="max-h-80 overflow-y-auto scrollbar-sleek">
          {choices.map((id) => (
            <DropdownMenuItem key={id} className="gap-2" onSelect={() => setAgent(id)}>
              <AgentVariantIcon agent={id} size={14} />
              {getAgentLabel(id)}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <div className="mt-3 px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {t('sidebar.chat.recent', 'Chats')}
      </div>
      <div className="worktree-sidebar-scrollbar min-h-0 flex-1 overflow-y-auto">
        {chats.length === 0 ? (
          <p className="px-2 py-2 text-xs text-muted-foreground">
            {t('sidebar.chat.empty', 'Your chats will show up here.')}
          </p>
        ) : (
          chats.map((chat) => {
            const current = !landing && chat.id === activeId
            return (
              <div
                key={chat.id}
                data-current={current ? 'true' : undefined}
                className={cn(
                  'group relative flex h-8 items-center rounded-md hover:bg-sidebar-accent',
                  current && 'bg-sidebar-accent'
                )}
              >
                <button
                  type="button"
                  className="flex min-w-0 flex-1 items-center gap-2 px-2 text-left text-[13px] outline-none focus-visible:ring-1 focus-visible:ring-ring rounded-md h-full"
                  onClick={() => {
                    hideChatLanding()
                    activateAndRevealFolderWorkspace(chat.id, { revealInSidebar: false })
                  }}
                >
                  <RiChat3Line className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate pr-5">{chat.name}</span>
                </button>
                <Button
                  type="button"
                  variant="ghost-muted"
                  size="icon-xs"
                  className="absolute right-1 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                  aria-label={t('sidebar.chat.delete', 'Delete chat')}
                  onClick={() => void useAppStore.getState().deleteFolderWorkspace(chat.id)}
                >
                  <RiDeleteBinLine className="size-3.5" />
                </Button>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
