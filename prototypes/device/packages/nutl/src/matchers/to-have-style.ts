import type { TestInstance } from 'test-renderer'

import { matchesSubset, pick } from './subset'
import {
  checkTestInstance,
  expectedReceived,
  hint,
  type MatcherContext,
  type MatcherResult,
} from './utils'

/** Passes when the element's NitroUI `style` prop has the given entries. */
export function toHaveStyle(
  this: MatcherContext,
  element: TestInstance,
  style: Record<string, unknown>,
): MatcherResult {
  checkTestInstance(this, 'toHaveStyle', element)
  const actual = element.props.style

  return {
    pass: matchesSubset(this, actual, style),
    message: () =>
      `${hint(this, 'toHaveStyle', 'style')}\n\n` +
      expectedReceived(this, 'have style', style, pick(actual, style)),
  }
}
