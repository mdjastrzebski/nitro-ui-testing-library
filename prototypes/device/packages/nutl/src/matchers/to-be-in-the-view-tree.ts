import type { TestInstance } from 'test-renderer'

import { getRenderResult } from '../screen'
import {
  checkTestInstance,
  hint,
  printElement,
  type MatcherContext,
  type MatcherResult,
} from './utils'

/**
 * Passes when the element is part of the view tree of the latest render. RNTL
 * calls this `toBeOnTheScreen`, but an element in the view tree may still be
 * off screen, e.g. on a navigation screen that isn't focused.
 */
export function toBeInTheViewTree(
  this: MatcherContext,
  element: TestInstance | null,
): MatcherResult {
  if (element !== null || !this.isNot) checkTestInstance(this, 'toBeInTheViewTree', element)

  const container = getScreenContainer()
  const pass = element != null && container != null && getRoot(element) === container

  return {
    pass,
    message: () =>
      `${hint(this, 'toBeInTheViewTree')}\n\n` +
      (pass
        ? `expected element not to be in the view tree, but found:\n\n${printElement(element)}`
        : 'element is not in the view tree'),
  }
}

function getRoot(element: TestInstance): TestInstance {
  let root = element
  while (root.parent) root = root.parent
  return root
}

/** The latest render's container, or `null` if it was unmounted. */
function getScreenContainer(): TestInstance | null {
  try {
    return getRenderResult()?.container ?? null
  } catch {
    return null
  }
}
