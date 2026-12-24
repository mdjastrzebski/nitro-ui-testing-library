// Shared by the matchers: the matcher context they use and failure messages.
import type { TestInstance } from 'test-renderer'

import { formatJson } from '../helpers/format'

/**
 * The parts of a matcher's `this` used here. Jest, Vitest and Bun all provide
 * them, so no runner's types are needed.
 */
export type MatcherContext = {
  isNot: boolean
  equals(a: unknown, b: unknown): boolean
  utils: {
    printExpected(value: unknown): string
    printReceived(value: unknown): string
  }
}

export type MatcherResult = { pass: boolean; message: () => string }

/**
 * The first line of a failure message, e.g. `expect(element).not.toHaveProp(name)`.
 * Written by hand: `utils.matcherHint` takes different arguments on each runner.
 */
export function hint(context: MatcherContext, matcher: string, args = '', received = 'element') {
  return `expect(${received})${context.isNot ? '.not' : ''}.${matcher}(${args})`
}

export function checkTestInstance(context: MatcherContext, matcher: string, received: unknown) {
  if (!isTestInstance(received)) {
    throw new Error(
      `${hint(context, matcher)}\n\n` +
        'received value must be an element returned by a query.\n' +
        `Received: ${context.utils.printReceived(received)}`,
    )
  }
}

export function printElement(element: TestInstance | null) {
  if (element == null) return 'null'
  const json = element.toJSON()
  return json == null ? 'null' : formatJson(json)
}

export function expectedReceived(
  context: MatcherContext,
  description: string,
  expected: unknown,
  received: unknown,
) {
  return (
    `Expected element ${context.isNot ? 'not ' : ''}to ${description}:\n` +
    `  ${context.utils.printExpected(expected)}\n` +
    `Received:\n  ${context.utils.printReceived(received)}`
  )
}

function isTestInstance(value: unknown): value is TestInstance {
  return (
    value != null &&
    typeof value === 'object' &&
    'type' in value &&
    'props' in value &&
    'children' in value &&
    'queryAll' in value
  )
}
