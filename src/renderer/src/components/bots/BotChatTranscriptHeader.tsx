import { RiGroupLine } from '@remixicon/react'
import { cn } from '@/lib/class-names'
import type { Bot } from '../../../../shared/bot-types'
import { botGroupFaces } from '../../../../shared/bots/bot-group-face-layout'
import { BotAvatar } from './BotAvatar'
import { useBotDescription } from './bot-chat-persona'
import { BotGroupFaces } from './BotGroupFaces'

const GROUP_HEADER_FACE_SLOT = 64

function TranscriptIdentityHeader({
  avatar,
  name,
  subtitle,
  className
}: {
  avatar: React.ReactNode
  name: string
  subtitle?: string | null
  className?: string
}): React.JSX.Element {
  return (
    <div
      data-bot-chat-header=""
      className={cn('flex w-full flex-col items-center px-6 pt-1 pb-4 text-center', className)}
    >
      {avatar}
      <h2 className="pt-3 text-base font-semibold text-chat-foreground-strong">{name}</h2>
      {subtitle ? (
        <p className="mt-1 max-w-sm text-balance text-xs text-chat-foreground-faint">{subtitle}</p>
      ) : null}
    </div>
  )
}

/** Centered bot identity above the first message in a 1:1 bot chat (Home or side chat). */
export function BotChatTranscriptHeader({ bot }: { bot: Bot }): React.JSX.Element {
  const description = useBotDescription(bot)
  return (
    <TranscriptIdentityHeader
      avatar={<BotAvatar bot={bot} className="size-16 rounded-2xl text-2xl" />}
      name={bot.name}
      subtitle={description}
    />
  )
}

/** Centered group identity above the first message (or empty state) of a group chat. */
export function BotGroupTranscriptHeader({
  name,
  members,
  subtitle,
  className
}: {
  name: string
  members: readonly Bot[]
  subtitle?: string | null
  className?: string
}): React.JSX.Element {
  return (
    <TranscriptIdentityHeader
      className={className}
      avatar={
        members.length > 0 ? (
          <BotGroupFaces
            faces={botGroupFaces(members, (bot) => bot.id)}
            slot={GROUP_HEADER_FACE_SLOT}
            className="size-16"
          />
        ) : (
          <span
            aria-hidden
            className="flex size-16 items-center justify-center rounded-full border border-dashed border-input text-muted-foreground"
          >
            <RiGroupLine className="size-7" />
          </span>
        )
      }
      name={name}
      subtitle={subtitle}
    />
  )
}
