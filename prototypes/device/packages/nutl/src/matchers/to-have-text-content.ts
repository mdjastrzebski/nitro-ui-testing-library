import type { TestInstance } from 'test-renderer'

import { getTextContent } from '../helpers/text-content'
import { matches, type TextMatch, type TextMatchOptions } from '../matches'
import {
  checkTestInstance,
  expectedReceived,
  hint,
  type MatcherContext,
  type MatcherResult,
} from './utils'

/** Passes when the element's text matches, exactly unless `exact: false`. */
export function toHaveTextContent(
  this: MatcherContext,
  element: TestInstance,
  expected: TextMatch,
  options?: TextMatchOptions,
): MatcherResult {
  checkTestInstance(this, 'toHaveTextContent', element)
  const text = getTextContent(element)

  return {
    pass: matches(expected, text, options),
    message: () =>
      `${hint(this, 'toHaveTextContent', 'expected')}\n\n` +
      expectedReceived(this, 'have text content', expected, text),
  }
}
