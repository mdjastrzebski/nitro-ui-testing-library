import type { TestInstance } from 'test-renderer'

import {
  checkTestInstance,
  expectedReceived,
  hint,
  type MatcherContext,
  type MatcherResult,
} from './utils'

/** Passes when the element has the `name` prop, equal to `value` if given. */
export function toHaveProp(
  this: MatcherContext,
  element: TestInstance,
  name: string,
  value?: unknown,
): MatcherResult {
  checkTestInstance(this, 'toHaveProp', element)
  const hasValue = value !== undefined
  const hasProp = name in element.props
  const actual = element.props[name]
  const pass = hasValue ? hasProp && this.equals(actual, value) : hasProp

  return {
    pass,
    message: () =>
      `${hint(this, 'toHaveProp', hasValue ? 'name, value' : 'name')}\n\n` +
      expectedReceived(
        this,
        'have prop',
        hasValue ? { [name]: value } : name,
        hasProp ? { [name]: actual } : undefined,
      ),
  }
}
