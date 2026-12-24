import type { TestInstance } from 'test-renderer'

import { HOST_TEXT_INPUT } from '../helpers/host-components'
import { getTextInputValue } from '../helpers/mock-text-input-ref'
import { matches, type TextMatch, type TextMatchOptions } from '../matches'
import { makeQueries, type QueryAllByQuery } from './make-queries'

export type ByDisplayValueOptions = TextMatchOptions

/**
 * Finds host `TextInput` elements whose current text matches: `defaultValue`,
 * plus any edits made through the input's ref.
 */
function queryAllByDisplayValue(
  container: TestInstance,
): QueryAllByQuery<TextMatch, ByDisplayValueOptions> {
  return (value, options) =>
    container.queryAll(
      (node) => node.type === HOST_TEXT_INPUT && matches(value, getTextInputValue(node), options),
    )
}

const { getBy, getAllBy, queryBy, queryAllBy, findBy, findAllBy } = makeQueries(
  queryAllByDisplayValue,
  (value) => `Unable to find an element with display value: ${String(value)}`,
  (value) => `Found multiple elements with display value: ${String(value)}`,
)

export const bindByDisplayValueQueries = (container: TestInstance) => ({
  getByDisplayValue: getBy(container),
  getAllByDisplayValue: getAllBy(container),
  queryByDisplayValue: queryBy(container),
  queryAllByDisplayValue: queryAllBy(container),
  findByDisplayValue: findBy(container),
  findAllByDisplayValue: findAllBy(container),
})
