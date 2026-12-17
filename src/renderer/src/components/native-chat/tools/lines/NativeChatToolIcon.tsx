import {
  RiBrainLine,
  RiEyeLine,
  RiFolderLine,
  RiGlobalLine,
  RiListCheck2,
  RiMessage2Line,
  RiPencilLine,
  RiPlugLine,
  RiRobotLine,
  RiSearchLine,
  RiTerminalBoxLine,
  RiToolsLine,
  type RemixiconComponentType
} from '@remixicon/react'
import type { NativeChatMcpIdentity } from '../../../../../../shared/native-chat/tools/native-chat-tool-identity'
import { cn } from '@/lib/class-names'
import {
  nativeChatToolIconName,
  type NativeChatToolIconName
} from '../../../../../../shared/native-chat/tools/native-chat-tool-icon'

const NATIVE_CHAT_TOOL_GLYPHS: Record<NativeChatToolIconName, RemixiconComponentType> = {
  eye: RiEyeLine,
  search: RiSearchLine,
  folder: RiFolderLine,
  'square-terminal': RiTerminalBoxLine,
  pencil: RiPencilLine,
  globe: RiGlobalLine,
  plug: RiPlugLine,
  bot: RiRobotLine,
  'list-checks': RiListCheck2,
  wrench: RiToolsLine,
  'message-square-more': RiMessage2Line,
  brain: RiBrainLine
}

/** Use the same fixed glyph slot for known and unknown categories to align rows: the transcript's
 *  14px icon column, with the row's words 6px after it. */
function NativeChatGlyphSlot({
  glyph: Glyph,
  className
}: {
  glyph: RemixiconComponentType
  className?: string
}): React.JSX.Element {
  return (
    <span className={cn('flex size-3.5 shrink-0 items-center justify-center', className)}>
      <Glyph aria-hidden className="size-3.5" />
    </span>
  )
}

/** Resolve row and live-header categories together; decorative glyphs require adjacent accessible text. */
export function NativeChatToolIcon({
  rowWord,
  mcpIdentity,
  input,
  className
}: {
  /** The word the row renders, which is the row's whole identity. */
  rowWord: string
  mcpIdentity?: NativeChatMcpIdentity
  /** A command tool's input, which can narrow its glyph to the browser's. */
  input?: unknown
  className?: string
}): React.JSX.Element {
  return (
    <NativeChatGlyphSlot
      glyph={NATIVE_CHAT_TOOL_GLYPHS[nativeChatToolIconName(rowWord, mcpIdentity, input)]}
      className={className}
    />
  )
}

/** Use the row glyph table and slot for a caller-resolved settled-run category. */
export function NativeChatToolRunIcon({
  iconName,
  className
}: {
  iconName: NativeChatToolIconName
  className?: string
}): React.JSX.Element {
  return <NativeChatGlyphSlot glyph={NATIVE_CHAT_TOOL_GLYPHS[iconName]} className={className} />
}
