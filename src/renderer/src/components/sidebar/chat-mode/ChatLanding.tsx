import React from 'react'
import { cn } from '@/lib/class-names'
import { useTranslate } from '@/i18n/use-translate'
import {
  normalizeSyntaxColorScheme,
  SyntaxColorSchemeContext
} from '@/lib/syntax-highlighting/syntax-color-scheme'
import { NativeChatComposer } from '@/components/native-chat/composer/NativeChatComposer'
import type { NativeChatComposerHandle } from '@/components/native-chat/composer/native-chat-composer-types'
import type { NativeChatStructuredComposerTransport } from '@/components/native-chat/composer/submit/native-chat-structured-composer-transport'
import { useNativeChatComposerError } from '@/components/native-chat/composer/controls/use-native-chat-composer-notice'
import type { NativeChatComposerNotice } from '@/components/native-chat/composer/controls/native-chat-composer-notice'
import { NativeChatAsciiBackdrop } from '@/components/native-chat/host-access/NativeChatAsciiBackdrop'
import { NativeChatEmptyState } from '@/components/native-chat/host-access/NativeChatEmptyState'
import { NativeChatPaneFileDropSurface } from '@/components/native-chat/attachments/intake/NativeChatPaneFileDropSurface'
import { NATIVE_CHAT_APPEARANCE_ROOT_CLASS } from '@/components/native-chat/appearance/native-chat-appearance-style'
import { useNativeChatStoreAppearanceStyle } from '@/components/native-chat/appearance/use-native-chat-store-appearance-style'
import {
  usePendingNativeChatOptions,
  type PendingNativeChatOptionsSource
} from '@/components/worktree-creation/use-pending-native-chat-options'
import { PaneCard } from '@/components/tab-group/panel/PaneCard'
import { pendingCreationChatDraftScopeKey } from '@/lib/workspace/creation/pending-worktree-creation'
import { LOCAL_EXECUTION_HOST_ID } from '../../../../../shared/execution-host/execution-host'
import { encodeStructuredAgentSessionOptionValue } from '../../../../../shared/agent-session/options/selection/structured-agent-session-option-codec'
import type { SessionOptionsSurface } from '../../../../../shared/native-chat/input/native-chat-session-options'
import { isBotAgent, type BotAgent } from '../../../../../shared/bot-types'
import type { NativeChatHarnessSwitchControl } from '@/components/native-chat/session/options/structured/use-native-chat-harness-switch'
import { useChatAgent, useChatLandingPicks, useChatLandingStore } from './chat-landing-state'
import { startChat } from './start-chat'

const LANDING_ID = 'chat-mode-landing'
const SCOPE = pendingCreationChatDraftScopeKey(LANDING_ID)
const NO_COMMAND_CAUSES = {
  working: false,
  prompt: false,
  background: false,
  sending: false,
  retry: false
} as const

/** Empty chat before any workspace exists: the first message creates the chat, so nothing is listed until then. */
export default function ChatLanding(): React.JSX.Element | null {
  const { agent, setAgent } = useChatAgent()
  // Remount per agent so model/effort picks never leak between agents.
  return agent ? <LandingFor key={agent} agent={agent} setAgent={setAgent} /> : null
}

function LandingFor({
  agent,
  setAgent
}: {
  agent: BotAgent
  setAgent: (agent: BotAgent) => void
}): React.JSX.Element {
  const t = useTranslate()
  const appearanceStyle = useNativeChatStoreAppearanceStyle()
  const composerRef = React.useRef<NativeChatComposerHandle>(null)
  const { composerError, reportComposerError } = useNativeChatComposerError(NO_COMMAND_CAUSES)
  const picks = useChatLandingPicks(agent)
  const updatePicks = useChatLandingStore((s) => s.updatePicks)
  // The options hook reads a pending creation's agent and picks; a stand-in carries just those.
  const entry = React.useMemo(
    (): PendingNativeChatOptionsSource => ({
      creationId: LANDING_ID,
      request: { agent, launchInputs: { chatSessionOptions: picks } }
    }),
    [agent, picks]
  )
  const options = usePendingNativeChatOptions(entry, LOCAL_EXECUTION_HOST_ID, undefined)
  const surface = React.useMemo(
    (): SessionOptionsSurface => ({
      ...options.surface,
      setOption: async (id, value) => {
        const encoded = encodeStructuredAgentSessionOptionValue(id, value)
        if (encoded !== null && options.snapshot.some((o) => o.id === id && o.settable)) {
          updatePicks(agent, (current) => ({ ...current, [id]: encoded }))
        }
        return { snapshot: options.snapshot }
      }
    }),
    [agent, options.snapshot, options.surface, updatePicks]
  )

  const harnessSwitch = React.useMemo<NativeChatHarnessSwitchControl>(
    () => ({
      activeAgent: agent,
      selectedAgent: agent,
      pendingSwitch: null,
      switching: false,
      switchTo: async (nextAgent, options) => {
        if (nextAgent === agent) {
          return true
        }
        if (!isBotAgent(nextAgent)) {
          return false
        }
        updatePicks(nextAgent, () => (options ? { ...options } : {}))
        setAgent(nextAgent)
        return true
      }
    }),
    [agent, setAgent, updatePicks]
  )

  const transport = React.useMemo(
    (): NativeChatStructuredComposerTransport => ({
      capturePresentation: () => () => true,
      dispatchCommand: async () => ({ handled: false, accepted: false, error: null }),
      send: async (text, attachments) => {
        // shortcut: attachments need a chat to land in; support them when the session can adopt staged files.
        if (attachments.length > 0) {
          reportComposerError(
            t('sidebar.chat.attachmentsLater', 'Attach files after the chat has started.')
          )
          return false
        }
        try {
          return await startChat(agent, text, picks)
        } catch (error) {
          reportComposerError(error instanceof Error ? error.message : String(error))
          return false
        }
      },
      optionsSurface: surface,
      optionSnapshot: options.snapshot,
      harnessSwitch,
      attachmentStagingScope: SCOPE,
      onError: reportComposerError,
      runtime: 'local',
      sessionId: SCOPE,
      runtimeEnvironmentId: null
    }),
    [agent, harnessSwitch, options.snapshot, picks, reportComposerError, surface, t]
  )

  const notices = React.useMemo(
    (): NativeChatComposerNotice[] =>
      composerError ? [{ key: 'composer-error', kind: 'error', ...composerError }] : [],
    [composerError]
  )
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => composerRef.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [])

  const tabId = `${SCOPE}:tab`
  const syntaxColorScheme = normalizeSyntaxColorScheme(appearanceStyle.colorScheme)
  return (
    <div data-creation-surface="" className="absolute inset-0 z-10 flex flex-col bg-background">
      <div className="h-(--app-header-height) shrink-0" />
      <PaneCard>
        <NativeChatPaneFileDropSurface className="relative flex min-h-0 w-full flex-1 flex-col">
          <div
            data-native-chat-root="true"
            className={cn(
              NATIVE_CHAT_APPEARANCE_ROOT_CLASS,
              appearanceStyle.colorScheme === 'dark'
                ? 'nc-d'
                : appearanceStyle.colorScheme === 'light'
                  ? 'nc-l'
                  : undefined,
              'relative isolate flex min-h-0 w-full flex-1 flex-col [container-type:size]'
            )}
            style={appearanceStyle}
            data-native-chat-scheme={appearanceStyle.colorScheme}
          >
            <SyntaxColorSchemeContext.Provider value={syntaxColorScheme}>
              <NativeChatAsciiBackdrop show />
              <div className="relative flex min-h-0 flex-1 flex-col">
                <NativeChatEmptyState kind="empty" agent={agent} brand />
              </div>
              <NativeChatComposer
                ref={composerRef}
                terminalTabId={tabId}
                paneKey={`${tabId}:composer`}
                draftScopeKey={SCOPE}
                targetPtyId={null}
                agent={agent}
                structuredTransport={transport}
                notices={notices}
                workspacePending
              />
            </SyntaxColorSchemeContext.Provider>
          </div>
        </NativeChatPaneFileDropSurface>
      </PaneCard>
    </div>
  )
}
