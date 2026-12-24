// Adapted from React Native Testing Library's matchers. Only the ones NitroUI
// can support are here: the rest need accessibility props NitroUI doesn't have.
import { toBeInTheViewTree } from './to-be-in-the-view-tree'
import { toBeEmptyElement } from './to-be-empty-element'
import { toContainElement } from './to-contain-element'
import { toHaveTextContent } from './to-have-text-content'
import { toHaveDisplayValue } from './to-have-display-value'
import { toHaveProp } from './to-have-prop'
import { toHaveStyle } from './to-have-style'
import { toHaveLayout } from './to-have-layout'

export const matchers = {
  toBeInTheViewTree,
  toBeEmptyElement,
  toContainElement,
  toHaveTextContent,
  toHaveDisplayValue,
  toHaveProp,
  toHaveStyle,
  toHaveLayout,
}
