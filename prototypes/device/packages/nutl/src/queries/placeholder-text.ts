import type { TestInstance } from 'test-renderer'

import { HOST_TEXT_INPUT } from '../helpers/host-components'
import { matches, type TextMatch, type TextMatchOptions } from '../matches'
import { makeQueries, type QueryAllByQuery } from './make-queries'

export type ByPlaceholderTextOptions = TextMatchOptions

/** Finds host `TextInput` elements whose `placeholder` matches. */
function queryAllByPlaceholderText(
  container: TestInstance,
): QueryAllByQuery<TextMatch, ByPlaceholderTextOptions> {
  return (placeholder, options) =>
    container.queryAll(
      (node) =>
        node.type === HOST_TEXT_INPUT && matches(placeholder, node.props.placeholder, options),
    )
}

const { getBy, getAllBy, queryBy, queryAllBy, findBy, findAllBy } = makeQueries(
  queryAllByPlaceholderText,
  (placeholder) => `Unable to find an element with placeholder: ${String(placeholder)}`,
  (placeholder) => `Found multiple elements with placeholder: ${String(placeholder)}`,
)

export const bindByPlaceholderTextQueries = (container: TestInstance) => ({
  getByPlaceholderText: getBy(container),
  getAllByPlaceholderText: getAllBy(container),
  queryByPlaceholderText: queryBy(container),
  queryAllByPlaceholderText: queryAllBy(container),
  findByPlaceholderText: findBy(container),
  findAllByPlaceholderText: findAllBy(container),
})
