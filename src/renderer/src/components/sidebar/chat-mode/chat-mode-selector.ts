import type { AppState } from '@/store/types'

/** Chat mode strips the Code chrome (run/terminal buttons, extra right-sidebar tabs). */
export const selectIsChatMode = (state: Pick<AppState, 'sidebarBody'>): boolean =>
  state.sidebarBody === 'chat'
