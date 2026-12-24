import type { TestInstance } from 'test-renderer'

import {
  checkTestInstance,
  hint,
  printElement,
  type MatcherContext,
  type MatcherResult,
} from './utils'

/** Passes when `element` is a descendant of `container`. */
export function toContainElement(
  this: MatcherContext,
  container: TestInstance,
  element: TestInstance | null,
): MatcherResult {
  checkTestInstance(this, 'toContainElement', container)
  if (element !== null) checkTestInstance(this, 'toContainElement', element)

  const pass = element != null && container.queryAll((node) => node === element).length > 0

  return {
    pass,
    message: () =>
      `${hint(this, 'toContainElement', 'element', 'container')}\n\n` +
      `${printElement(container)}\n\n${pass ? 'contains' : 'does not contain'}:\n\n` +
      printElement(element),
  }
}
