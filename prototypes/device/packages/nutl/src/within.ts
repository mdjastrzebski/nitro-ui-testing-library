import type { TestInstance } from 'test-renderer'

import { bindByDisplayValueQueries } from './queries/display-value'
import { bindByPlaceholderTextQueries } from './queries/placeholder-text'
import { bindByTextQueries } from './queries/text'

/** Returns all queries, scoped to `instance` and its descendants. */
export function within(instance: TestInstance) {
  return {
    ...bindByTextQueries(instance),
    ...bindByPlaceholderTextQueries(instance),
    ...bindByDisplayValueQueries(instance),
  }
}

export type BoundQueries = ReturnType<typeof within>
