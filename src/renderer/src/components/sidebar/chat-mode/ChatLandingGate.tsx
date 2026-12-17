import React, { Suspense, lazy } from 'react'
import { useChatLandingShown } from './chat-landing-state'

const ChatLanding = lazy(() => import('./ChatLanding'))

/** Covers the Code workbench with the empty chat while chat mode has no chat open. */
export function ChatLandingGate(): React.JSX.Element | null {
  return useChatLandingShown() ? (
    <Suspense fallback={null}>
      <ChatLanding />
    </Suspense>
  ) : null
}
