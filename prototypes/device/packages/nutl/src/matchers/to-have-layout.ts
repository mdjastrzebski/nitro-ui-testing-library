import type { TestInstance } from 'test-renderer'

import { matchesSubset, pick } from './subset'
import {
  checkTestInstance,
  expectedReceived,
  hint,
  type MatcherContext,
  type MatcherResult,
} from './utils'

/** Passes when the element's NitroUI `layout` prop has the given entries. */
export function toHaveLayout(
  this: MatcherContext,
  element: TestInstance,
  layout: Record<string, unknown>,
): MatcherResult {
  checkTestInstance(this, 'toHaveLayout', element)
  const actual = element.props.layout

  return {
    pass: matchesSubset(this, actual, layout),
    message: () =>
      `${hint(this, 'toHaveLayout', 'layout')}\n\n` +
      expectedReceived(this, 'have layout', layout, pick(actual, layout)),
  }
}
