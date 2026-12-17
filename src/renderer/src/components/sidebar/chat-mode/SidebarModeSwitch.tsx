import React from 'react'
import { useAppStore } from '@/store/index'
import { useTranslate } from '@/i18n/use-translate'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/class-names'
import { switchSidebarMode } from './switch-sidebar-mode'
import { SidebarChatBody } from './SidebarChatBody'

/** Chat | Code tabs over the body: the chat list in Chat mode, else `children` (workspace list and Activity count as Code). */
export const SidebarModeSwitch = React.memo(function SidebarModeSwitch({
  children
}: {
  children: React.ReactNode
}) {
  const t = useTranslate()
  const chat = useAppStore((s) => s.sidebarBody === 'chat')
  const tab = (active: boolean, label: string, onClick: () => void): React.JSX.Element => (
    <Button
      type="button"
      variant="ghost-muted"
      size="xs"
      role="tab"
      aria-selected={active}
      className={cn('relative flex-1', active && 'text-foreground')}
      onClick={onClick}
    >
      {label}
    </Button>
  )
  return (
    <>
      <div role="tablist" className="relative flex shrink-0 gap-1 mx-2 mt-2">
        <span
          aria-hidden
          className="absolute inset-y-0 left-0 w-[calc(50%-2px)] rounded-md bg-foreground/10 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ transform: chat ? 'translateX(0)' : 'translateX(calc(100% + 4px))' }}
        />
        {tab(chat, t('sidebar.mode.chat', 'Chat'), () => switchSidebarMode('chat'))}
        {tab(!chat, t('sidebar.mode.code', 'Code'), () => switchSidebarMode('workspaces'))}
      </div>
      <div
        key={chat ? 'chat' : 'code'}
        className="sidebar-mode-enter flex min-h-0 flex-1 flex-col"
        style={{ '--enter-x': chat ? '8px' : '-8px' } as React.CSSProperties}
      >
        {chat ? <SidebarChatBody /> : children}
      </div>
    </>
  )
})
