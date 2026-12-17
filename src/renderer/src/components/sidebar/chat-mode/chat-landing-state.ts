import { create } from 'zustand'
import { useAppStore } from '@/store/index'
import { useBotAgentMenu } from '@/components/bots/use-bot-agent-choices'
import { LOCAL_EXECUTION_HOST_ID } from '../../../../../shared/execution-host/execution-host'
import { isChatsGroup } from '../../../../../shared/project/groups/chats-group'
import type { BotAgent } from '../../../../../shared/bot-types'
import { selectIsChatMode } from './chat-mode-selector'

type ChatLandingState = {
  /** Workspace that was active when New chat was pressed; the landing shows until the active one changes. */
  landingFor: string | undefined
  picked: BotAgent | null
  setPicked: (agent: BotAgent) => void
}

export const useChatLandingStore = create<ChatLandingState>((set) => ({
  landingFor: undefined,
  picked: null,
  setPicked: (picked) => set({ picked })
}))

export const showChatLanding = (): void =>
  useChatLandingStore.setState({ landingFor: useAppStore.getState().activeWorktreeId ?? '' })

export const hideChatLanding = (): void => useChatLandingStore.setState({ landingFor: undefined })

/** Landing shows in chat mode when New chat was pressed here, or no chat is the active workspace. */
export function useChatLandingShown(): boolean {
  const chatMode = useAppStore(selectIsChatMode)
  const landingFor = useChatLandingStore((s) => s.landingFor)
  const active = useAppStore((s) => s.activeWorktreeId ?? '')
  const activeIsChat = useAppStore((s) => {
    const id = s.activeWorktreeId?.startsWith('folder:') ? s.activeWorktreeId.slice(7) : null
    const workspace = id ? s.folderWorkspaces.find((entry) => entry.id === id) : undefined
    return workspace
      ? s.projectGroups.some((g) => g.id === workspace.projectGroupId && isChatsGroup(g))
      : false
  })
  return chatMode && ((landingFor !== undefined && landingFor === active) || !activeIsChat)
}

/** Installed agents with a chat implementation, as the Bots picker lists them, and the one in use. */
export function useChatAgent(): {
  agent: BotAgent | undefined
  choices: BotAgent[]
  setAgent: (agent: BotAgent) => void
} {
  const picked = useChatLandingStore((s) => s.picked)
  const setAgent = useChatLandingStore((s) => s.setPicked)
  const { choices, defaultAgent } = useBotAgentMenu(LOCAL_EXECUTION_HOST_ID, true, undefined, true)
  const agent = picked && choices.includes(picked) ? picked : (defaultAgent ?? choices[0])
  return { agent, choices, setAgent }
}
