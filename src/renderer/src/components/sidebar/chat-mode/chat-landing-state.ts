import { create } from 'zustand'
import { useAppStore } from '@/store/index'
import { useBotAgentMenu } from '@/components/bots/use-bot-agent-choices'
import { LOCAL_EXECUTION_HOST_ID } from '../../../../../shared/execution-host/execution-host'
import type { BotAgent } from '../../../../../shared/bot-types'
import { isChatConversationWorkspace, selectIsChatMode } from './chat-mode-selector'

type ChatLandingState = {
  /** Workspace that was active when New chat was pressed; the landing shows until the active one changes. */
  landingFor: string | undefined
  picked: BotAgent | null
  picksByAgent: Partial<Record<BotAgent, Readonly<Record<string, string>>>>
  setPicked: (agent: BotAgent) => void
  updatePicks: (
    agent: BotAgent,
    update: (current: Readonly<Record<string, string>>) => Readonly<Record<string, string>>
  ) => void
}

const NO_PICKS: Readonly<Record<string, string>> = {}

export const useChatLandingStore = create<ChatLandingState>((set) => ({
  landingFor: undefined,
  picked: null,
  picksByAgent: {},
  setPicked: (picked) => set({ picked }),
  updatePicks: (agent, update) =>
    set((state) => {
      const current = state.picksByAgent[agent] ?? NO_PICKS
      return { picksByAgent: { ...state.picksByAgent, [agent]: update(current) } }
    })
}))

export function useChatLandingPicks(agent: BotAgent | undefined): Readonly<Record<string, string>> {
  return useChatLandingStore((s) => (agent ? s.picksByAgent[agent] : undefined)) ?? NO_PICKS
}

export const showChatLanding = (): void =>
  useChatLandingStore.setState({ landingFor: useAppStore.getState().activeWorktreeId ?? '' })

export const hideChatLanding = (): void => useChatLandingStore.setState({ landingFor: undefined })

/** Landing shows in chat mode when New chat was pressed here, or no chat is the active workspace. */
export function useChatLandingShown(): boolean {
  const chatMode = useAppStore(selectIsChatMode)
  const landingFor = useChatLandingStore((s) => s.landingFor)
  const active = useAppStore((s) => s.activeWorktreeId ?? '')
  const activeIsChat = useAppStore((s) => isChatConversationWorkspace(s, s.activeWorktreeId))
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
