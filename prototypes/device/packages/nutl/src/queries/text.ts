import type { TestInstance } from 'test-renderer'

import { HOST_TEXT } from '../helpers/host-components'
import { getTextContent } from '../helpers/text-content'
import { matches, type TextMatch, type TextMatchOptions } from '../matches'
import { makeQueries, type QueryAllByQuery } from './make-queries'

export type ByTextOptions = TextMatchOptions

/**
 * Finds host `Text` elements whose displayed text matches. NitroUI's `Text`
 * only takes string children, so unlike React Native there's no nesting to
 * account for.
 */
function queryAllByText(container: TestInstance): QueryAllByQuery<TextMatch, ByTextOptions> {
  return (text, options) =>
    container.queryAll(
      (node) => node.type === HOST_TEXT && matches(text, getTextContent(node), options),
    )
}

const { getBy, getAllBy, queryBy, queryAllBy, findBy, findAllBy } = makeQueries(
  queryAllByText,
  (text) => `Unable to find an element with text: ${String(text)}`,
  (text) => `Found multiple elements with text: ${String(text)}`,
)

export const bindByTextQueries = (container: TestInstance) => ({
  getByText: getBy(container),
  getAllByText: getAllBy(container),
  queryByText: queryBy(container),
  queryAllByText: queryAllBy(container),
  findByText: findBy(container),
  findAllByText: findAllBy(container),
})
