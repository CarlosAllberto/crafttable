import type { ContextualTourStepAction } from '../../../../shared/feature-education/contextual-tours/contextual-tours'
import { trackBrowserExtensionsWebStoreOpened } from '@/diagnostics/telemetry/browser-extensions-telemetry'

export function performContextualTourStepAction(args: {
  action: ContextualTourStepAction
  isLastStep: boolean
  finishTour: () => void
  advanceContextualTour: () => void
  detachContextualTourSource: () => void
  setSidebarOpen: (open: boolean) => void
  openTaskPage: () => void
  openModal: (modal: 'setup-guide', data?: Record<string, unknown>) => void
  openClientHostedBrowserSettings: () => void
  openChromeWebStore: () => Promise<boolean>
  reportChromeWebStoreOpenFailure: () => void
  openWorkspaceComposer: () => void
  schedule: (callback: () => void) => void
}): void {
  const advanceOrFinish = (): void => {
    if (args.isLastStep) {
      args.finishTour()
    } else {
      args.advanceContextualTour()
    }
  }

  switch (args.action.kind) {
    case 'next':
      advanceOrFinish()
      return
    case 'complete':
      args.finishTour()
      return
    case 'create-worktree':
      // Detach before composer handoff; the tour cancels over modals and source unmount must not record stray suppression.
      args.detachContextualTourSource()
      args.setSidebarOpen(true)
      args.openWorkspaceComposer()
      return
    case 'show-worktrees':
      args.setSidebarOpen(true)
      advanceOrFinish()
      return
    case 'open-tasks':
      // Detach the terminal source before the CTA navigates to Tasks for the final guide step.
      args.detachContextualTourSource()
      args.openTaskPage()
      advanceOrFinish()
      return
    case 'open-getting-started':
      args.finishTour()
      args.schedule(() => {
        args.openModal('setup-guide', { telemetrySource: 'contextual_tour' })
      })
      return
    case 'open-client-hosted-browser-settings':
      // Why: the settings page replaces the pane the tooltip is anchored to.
      args.finishTour()
      args.schedule(() => {
        args.openClientHostedBrowserSettings()
      })
      return
    case 'open-chrome-web-store':
      void args.openChromeWebStore().then((opened) => {
        if (opened) {
          // Only the extensions banner offers this action.
          trackBrowserExtensionsWebStoreOpened('banner')
          args.finishTour()
        } else {
          args.reportChromeWebStoreOpenFailure()
        }
      }, args.reportChromeWebStoreOpenFailure)
  }
}
