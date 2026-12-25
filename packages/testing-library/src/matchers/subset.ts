// Subset matching for object props, shared by `toHaveStyle` and `toHaveLayout`.
import type { MatcherContext } from './utils'

export function matchesSubset(
  context: MatcherContext,
  actual: unknown,
  expected: Record<string, unknown>,
): boolean {
  const record = isRecord(actual) ? actual : {}
  return Object.entries(expected).every(([key, value]) => context.equals(record[key], value))
}

/** Picks the entries of `actual` that `expected` checks, for failure messages. */
export function pick(actual: unknown, expected: Record<string, unknown>) {
  if (!isRecord(actual)) return actual
  const picked: Record<string, unknown> = {}
  for (const key of Object.keys(expected)) {
    if (key in actual) picked[key] = actual[key]
  }

  return picked
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
