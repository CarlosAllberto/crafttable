import type { AppState } from '../../types'
import type { FeatureInteractionId } from '../../../../../shared/feature-education/interactions/feature-interaction-catalog'
import { getContextualTour } from '../../../../../shared/feature-education/contextual-tours/contextual-tours'
import {
  getNextVisibleContextualTourStepIndex,
  hasContextualTourTarget
} from '../../../components/contextual-tours/contextual-tour-gate'

export function getContextualTourProgressionForFeatureInteraction(
  state: AppState,
  id: FeatureInteractionId
):
  | 'advance'
  | 'complete'
  | 'reveal-sidebar-and-advance'
  | 'advance-to-next-step'
  | 'reveal-sidebar'
  | null {
  if (!state.activeContextualTourId) {
    return null
  }
  const tour = getContextualTour(state.activeContextualTourId)
  const step = tour.steps[state.activeContextualTourStepIndex]
  if (step?.advanceOnFeatureInteraction !== id) {
    return null
  }
  const nextStepIndex = getNextVisibleContextualTourStepIndex({
    tour,
    currentStepIndex: state.activeContextualTourStepIndex,
    targetExists: hasContextualTourTarget
  })
  if (nextStepIndex !== null) {
    return 'advance'
  }
  // Completing here would mark the tour seen and drop a next tip whose target isn't measurable yet.
  return state.activeContextualTourStepIndex + 1 < tour.steps.length
    ? 'advance-to-next-step'
    : 'complete'
}
