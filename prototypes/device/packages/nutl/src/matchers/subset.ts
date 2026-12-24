// Subset matching for object props, shared by `toHaveStyle` and `toHaveLayout`.
import type { MatcherContext } from './utils'

export function matchesSubset(
  context: MatcherContext,
  actual: unknown,
  expected: Record<string, unknown>,
): boolean {
  const record = actual != null && typeof actual === 'object' ? actual : {}
  return Object.entries(expected).every(([key, value]) =>
    context.equals((record as Record<string, unknown>)[key], value),
  )
}

/** Picks the entries of `actual` that `expected` checks, for failure messages. */
export function pick(actual: unknown, expected: Record<string, unknown>) {
  if (actual == null || typeof actual !== 'object') return actual
  const picked: Record<string, unknown> = {}
  for (const key of Object.keys(expected)) {
    if (key in actual) picked[key] = (actual as Record<string, unknown>)[key]
  }

  return picked
}
