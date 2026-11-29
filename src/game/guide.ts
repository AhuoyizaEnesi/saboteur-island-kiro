/**
 * Ghost guide for Practice mode.
 *
 * Pure function: takes plain booleans/numbers describing the player's current
 * state and returns exactly one short sentence to show, or null when there is
 * nothing useful left to say.  No imports, no side-effects.
 */

export interface GuideState {
  /** True once the player has walked (position has changed from start). */
  hasMoved: boolean
  /** Distance to the nearest landmark that still has an open task. */
  distToNearestOpenTask: number
  /** True while the order/build box is open. */
  isOrderBoxOpen: boolean
  /** True if the most recent order did not complete the task. */
  didLastOrderMiss: boolean
  /** How many tasks remain (including current). */
  tasksLeft: number
}

/**
 * Returns the one line the ghost should say, or null when the guide has
 * nothing more to add.
 *
 * Rules for callers:
 * - Only call this in Practice mode.
 * - Treat null as "hide the guide".
 * - Every returned string is under 90 characters and contains no emoji.
 */
export function ghostLine(state: GuideState): string | null {
  const { hasMoved, distToNearestOpenTask, isOrderBoxOpen, didLastOrderMiss, tasksLeft } = state

  if (tasksLeft <= 0) {
    return 'All done. The island looks almost respectable.'
  }

  if (!hasMoved) {
    return 'Walk to a task landmark — WASD or click the ground. It won\'t bite much.'
  }

  if (distToNearestOpenTask > 3 && !isOrderBoxOpen) {
    return 'Keep walking. Your task is just ahead, allegedly.'
  }

  if (distToNearestOpenTask <= 3 && !isOrderBoxOpen) {
    return 'Press E or tap the Build button to open the order box.'
  }

  if (isOrderBoxOpen && didLastOrderMiss) {
    return 'Almost. Try being more specific — color, count, or where to put it.'
  }

  if (isOrderBoxOpen && !didLastOrderMiss) {
    return 'Tell the builder what to make. Probably won\'t get it wrong twice.'
  }

  return null
}
