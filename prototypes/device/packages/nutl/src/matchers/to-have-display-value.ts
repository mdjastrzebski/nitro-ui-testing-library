import type { TestInstance } from 'test-renderer'

import { HOST_TEXT_INPUT } from '../helpers/host-components'
import { getTextInputValue } from '../helpers/mock-text-input-ref'
import { matches, type TextMatch, type TextMatchOptions } from '../matches'
import {
  checkTestInstance,
  expectedReceived,
  hint,
  type MatcherContext,
  type MatcherResult,
} from './utils'

/** Passes when a `TextInput`'s current text matches. See `getByDisplayValue`. */
export function toHaveDisplayValue(
  this: MatcherContext,
  element: TestInstance,
  expected: TextMatch,
  options?: TextMatchOptions,
): MatcherResult {
  checkTestInstance(this, 'toHaveDisplayValue', element)
  if (element.type !== HOST_TEXT_INPUT) {
    throw new Error(
      `${hint(this, 'toHaveDisplayValue', 'expected')}\n\n` +
        `toHaveDisplayValue() works only with TextInput elements, got: ${element.type}`,
    )
  }

  const value = getTextInputValue(element)

  return {
    pass: matches(expected, value, options),
    message: () =>
      `${hint(this, 'toHaveDisplayValue', 'expected')}\n\n` +
      expectedReceived(this, 'have display value', expected, value),
  }
}
