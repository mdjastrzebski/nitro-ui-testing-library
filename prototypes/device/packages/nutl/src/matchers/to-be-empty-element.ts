import type { TestInstance } from 'test-renderer'

import {
  checkTestInstance,
  hint,
  printElement,
  type MatcherContext,
  type MatcherResult,
} from './utils'

/** Passes when the element has no children, including text. */
export function toBeEmptyElement(this: MatcherContext, element: TestInstance): MatcherResult {
  checkTestInstance(this, 'toBeEmptyElement', element)
  const pass = element.children.length === 0

  return {
    pass,
    message: () =>
      `${hint(this, 'toBeEmptyElement')}\n\n` +
      (pass
        ? 'Expected element not to be empty'
        : `Expected element to be empty, received:\n\n${printElement(element)}`),
  }
}
