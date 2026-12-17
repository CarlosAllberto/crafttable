import { useEffect, type RefObject } from 'react'
import { useAppStore } from '@/store/index'

/** Slides the page in when switching Chat/Code (transitions.dev "Page slide"). */
export function useModeContentTransition(ref: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    let wasChat = useAppStore.getState().sidebarBody === 'chat'
    return useAppStore.subscribe((state) => {
      const isChat = state.sidebarBody === 'chat'
      if (isChat === wasChat) {
        return
      }
      wasChat = isChat
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return
      }
      const x = isChat ? '8px' : '-8px'
      ref.current?.animate(
        [
          { opacity: 0, transform: `translateX(${x})`, filter: 'blur(3px)' },
          { opacity: 1, transform: 'none', filter: 'blur(0)' }
        ],
        { duration: 250, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      )
    })
  }, [ref])
}
